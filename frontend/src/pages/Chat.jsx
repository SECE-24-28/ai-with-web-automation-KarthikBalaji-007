import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../context/ChatContext'
import Sidebar from '../components/Sidebar/Sidebar'
import ChatWindow from '../components/ChatWindow/ChatWindow'
import SettingsPanel from '../components/Settings/SettingsPanel'
import DecryptedText from '../components/ReactBits/DecryptedText'
import './Chat.css'

export default function Chat() {
  const { user, loading, signOut } = useAuth()
  const { loadConversations, loadModels, createConversation, selectConversation } = useChat()
  const navigate = useNavigate()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    if (!loading && !user) navigate('/')
  }, [user, loading, navigate])

  useEffect(() => {
    if (user) {
      loadConversations().then(async (convs) => {
        if (convs && convs.length > 0) {
          // Auto-select most recent conversation
          selectConversation(convs[0].id)
        } else if (convs !== undefined) {
          // No conversations yet — auto-create one so typing works immediately
          await createConversation()
        }
      })
      loadModels()
    }
  }, [user])

  if (loading || !user) return (
    <div className="chat-loader" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
      <div className="chat-loader-ring" />
      <DecryptedText text="NOVA is waking up..." speed={60} animateOn="view" className="text-muted" />
    </div>
  )

  return (
    <div className="chat-layout">
      <Sidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(o => !o)}
        onNewChat={createConversation}
        onSettingsOpen={() => setSettingsOpen(true)}
        user={user}
        onSignOut={signOut}
      />
      <main className={`chat-main ${!sidebarOpen ? 'sidebar-closed' : ''}`}>
        <ChatWindow onSettingsOpen={() => setSettingsOpen(o => !o)} />
      </main>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}
