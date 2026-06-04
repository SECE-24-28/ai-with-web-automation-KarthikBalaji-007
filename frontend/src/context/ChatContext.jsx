import { createContext, use, useReducer, useCallback } from 'react'
import { useAuth } from './AuthContext'

const ChatContext = createContext(null)

const initialState = {
  conversations: [],
  activeConversationId: null,
  messages: [],
  isStreaming: false,
  models: [],
  settings: {
    model: 'gemini-2.0-flash',
    temperature: 0.7,
    systemPrompt: '',
  },
}

function chatReducer(state, action) {
  switch (action.type) {
    case 'SET_CONVERSATIONS':
      return { ...state, conversations: action.payload }
    case 'ADD_CONVERSATION':
      return { ...state, conversations: [action.payload, ...state.conversations] }
    case 'UPDATE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.map(c =>
          c.id === action.payload.id ? { ...c, ...action.payload } : c
        ),
      }
    case 'DELETE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.filter(c => c.id !== action.payload),
        activeConversationId: state.activeConversationId === action.payload ? null : state.activeConversationId,
        messages: state.activeConversationId === action.payload ? [] : state.messages,
      }
    case 'SET_ACTIVE_CONVERSATION':
      return { ...state, activeConversationId: action.payload }
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload }
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] }
    case 'APPEND_STREAM':
      return {
        ...state,
        messages: state.messages.map((m, i) =>
          i === state.messages.length - 1 ? { ...m, content: m.content + action.payload } : m
        ),
      }
    case 'UPDATE_LAST_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((m, i) =>
          i === state.messages.length - 1 ? { ...m, ...action.payload } : m
        ),
      }
    case 'SET_STREAMING':
      return { ...state, isStreaming: action.payload }
    case 'SET_MODELS':
      return { ...state, models: action.payload }
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } }
    default:
      return state
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState)
  const { session } = useAuth()

  const authHeaders = useCallback(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${session?.access_token}`,
  }), [session])

  // Load conversations
  const loadConversations = useCallback(async () => {
    if (!session) return undefined
    try {
      const res = await fetch('/api/conversations', { headers: authHeaders() })
      if (!res.ok) return []
      const data = await res.json()
      dispatch({ type: 'SET_CONVERSATIONS', payload: data })
      return data          // <-- return so callers can chain .then(convs => ...)
    } catch (err) { console.error('Load conversations error:', err); return [] }
  }, [session, authHeaders])

  // Load messages for a conversation
  const loadMessages = useCallback(async (conversationId) => {
    if (!session) return
    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, { headers: authHeaders() })
      const data = await res.json()
      dispatch({ type: 'SET_MESSAGES', payload: data })
    } catch (err) { console.error('Load messages error:', err) }
  }, [session, authHeaders])

  // Create new conversation
  const createConversation = useCallback(async () => {
    if (!session) return null
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ model: state.settings.model }),
      })
      const conv = await res.json()
      dispatch({ type: 'ADD_CONVERSATION', payload: conv })
      dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: conv.id })
      dispatch({ type: 'SET_MESSAGES', payload: [] })
      return conv
    } catch (err) { console.error('Create conversation error:', err); return null }
  }, [session, authHeaders, state.settings.model])

  // Select conversation
  const selectConversation = useCallback(async (id) => {
    dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: id })
    await loadMessages(id)
  }, [loadMessages])

  // Send message with streaming
  const abortControllerRef = { current: null }

  const sendMessage = useCallback(async (content) => {
    if (!session || !state.activeConversationId || state.isStreaming) return

    dispatch({ type: 'ADD_MESSAGE', payload: { id: Date.now() + '_user', role: 'user', content, created_at: new Date().toISOString() } })
    dispatch({ type: 'ADD_MESSAGE', payload: { id: Date.now() + '_assistant', role: 'assistant', content: '', created_at: new Date().toISOString(), streaming: true } })
    dispatch({ type: 'SET_STREAMING', payload: true })

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          conversation_id: state.activeConversationId,
          message: content,
          model: state.settings.model,
          temperature: state.settings.temperature,
          system_prompt: state.settings.systemPrompt || null,
        }),
        signal: controller.signal,
      })

      const reader = res.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const text = decoder.decode(value, { stream: true })
        const lines = text.split('\n').filter(l => l.startsWith('data: '))
        for (const line of lines) {
          try {
            const json = JSON.parse(line.replace('data: ', ''))
            if (json.type === 'text') {
              dispatch({ type: 'APPEND_STREAM', payload: json.content })
            } else if (json.type === 'done') {
              dispatch({ type: 'UPDATE_LAST_MESSAGE', payload: { streaming: false, tokens_in: json.tokens_in, tokens_out: json.tokens_out } })
              if (json.title) dispatch({ type: 'UPDATE_CONVERSATION', payload: { id: state.activeConversationId, title: json.title } })
            }
          } catch { /* ignore parse errors */ }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Stream error:', err)
      dispatch({ type: 'UPDATE_LAST_MESSAGE', payload: { streaming: false, content: '⚠️ Error generating response.' } })
    } finally {
      dispatch({ type: 'SET_STREAMING', payload: false })
    }
  }, [session, state.activeConversationId, state.isStreaming, state.settings, authHeaders])

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      dispatch({ type: 'SET_STREAMING', payload: false })
    }
  }, [])

  const deleteConversation = useCallback(async (id) => {
    if (!session) return
    await fetch(`/api/conversations/${id}`, { method: 'DELETE', headers: authHeaders() })
    dispatch({ type: 'DELETE_CONVERSATION', payload: id })
  }, [session, authHeaders])

  const renameConversation = useCallback(async (id, title) => {
    if (!session) return
    const res = await fetch(`/api/conversations/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ title }),
    })
    const updated = await res.json()
    dispatch({ type: 'UPDATE_CONVERSATION', payload: updated })
  }, [session, authHeaders])

  const pinConversation = useCallback(async (id, pinned) => {
    if (!session) return
    const res = await fetch(`/api/conversations/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ pinned }),
    })
    const updated = await res.json()
    dispatch({ type: 'UPDATE_CONVERSATION', payload: updated })
  }, [session, authHeaders])

  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings })
  }, [])

  const loadModels = useCallback(async () => {
    try {
      const res = await fetch('/api/models')
      const { models } = await res.json()
      dispatch({ type: 'SET_MODELS', payload: models })
    } catch { /* silently fail */ }
  }, [])

  return (
    <ChatContext.Provider value={{
      ...state,
      loadConversations,
      loadMessages,
      createConversation,
      selectConversation,
      sendMessage,
      stopStreaming,
      deleteConversation,
      renameConversation,
      pinConversation,
      updateSettings,
      loadModels,
    }}>
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => {
  const ctx = use(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}
