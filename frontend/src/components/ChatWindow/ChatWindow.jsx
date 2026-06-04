import { useEffect, useRef, useState } from 'react'
import { useChat } from '../../context/ChatContext'
import Message from '../Message/Message'
import './ChatWindow.css'

const PROMPTS = [
  { icon: '✍️', text: 'Write a short story about a robot learning to paint' },
  { icon: '💡', text: 'Explain quantum computing like I\'m 10 years old' },
  { icon: '🔍', text: 'What are the key differences between REST and GraphQL?' },
  { icon: '🐍', text: 'Write a Python function to find all prime numbers up to N' },
]

const StopIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
const SendIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
const MicIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
const AttachIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
const SettingsIcon2 = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>

export default function ChatWindow({ onSettingsOpen }) {
  const { messages, isStreaming, sendMessage, stopStreaming, activeConversationId, settings } = useChat()
  const [input, setInput] = useState('')
  const [isListening, setIsListening] = useState(false)
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)
  const recognitionRef = useRef(null)

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px'
  }, [input])

  const handleSend = () => {
    if (!input.trim() || isStreaming || !activeConversationId) return
    sendMessage(input.trim())
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  // Voice Input (STT)
  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech recognition not supported in this browser.')
      return
    }
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SR()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join('')
      setInput(transcript)
    }
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => setIsListening(false)
    recognition.start()
    recognitionRef.current = recognition
    setIsListening(true)
  }

  const isEmpty = messages.length === 0

  return (
    <div className="chat-window">
      {/* Top bar */}
      <div className="chat-topbar">
        <span className="topbar-model badge badge-violet">{settings.model}</span>
        <button className="btn-icon" onClick={onSettingsOpen} title="Settings" id="topbar-settings-btn">
          <SettingsIcon2 />
        </button>
      </div>

      {/* Messages area */}
      <div className="messages-area scroll-area">
        {isEmpty ? (
          <div className="chat-empty animate-fade-up">
            <div className="empty-logo">
              <div className="empty-ring" />
              <span className="gradient-text" style={{ fontSize: 32, fontWeight: 800 }}>NOVA</span>
            </div>
            <p className="empty-subtitle">Your intelligent AI assistant. What shall we explore?</p>
            <div className="prompt-suggestions">
              {PROMPTS.map((p, i) => (
                <button
                  key={i}
                  className="prompt-chip glass"
                  onClick={() => { setInput(p.text); textareaRef.current?.focus() }}
                  style={{ animationDelay: `${i * 0.1}s` }}
                  id={`prompt-chip-${i}`}
                >
                  <span>{p.icon}</span>
                  <span>{p.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => <Message key={msg.id || i} message={msg} />)
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="input-area">
        <div className="input-box glass">
          <button className="btn-icon input-action-btn" onClick={() => fileInputRef.current?.click()} title="Attach file" id="attach-btn">
            <AttachIcon />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*,.pdf,.txt" style={{ display: 'none' }} onChange={() => {}} />
          <textarea
            ref={textareaRef}
            className="chat-input"
            placeholder={activeConversationId ? "Message NOVA... (Shift+Enter for new line)" : "Start a new chat first →"}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!activeConversationId}
            rows={1}
            id="chat-input"
          />
          <button
            className={`btn-icon input-action-btn voice-btn ${isListening ? 'listening' : ''}`}
            onClick={toggleVoice}
            title="Voice input"
            id="voice-btn"
          >
            <MicIcon />
          </button>
          {isStreaming ? (
            <button className="send-btn stop-btn" onClick={stopStreaming} id="stop-btn">
              <StopIcon />
            </button>
          ) : (
            <button
              className={`send-btn ${input.trim() ? 'send-active' : ''}`}
              onClick={handleSend}
              disabled={!input.trim() || !activeConversationId}
              id="send-btn"
            >
              <SendIcon />
            </button>
          )}
        </div>
        <p className="input-hint">NOVA can make mistakes. Verify important information.</p>
      </div>
    </div>
  )
}
