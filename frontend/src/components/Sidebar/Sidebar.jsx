import { useState, useRef } from 'react'
import { useChat } from '../../context/ChatContext'
import { useTheme } from '../../context/ThemeContext'
import './Sidebar.css'

const PinIcon = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>
const TrashIcon = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
const EditIcon = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
const NewChatIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
const MenuIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
const SettingsIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
const LogoutIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>

export default function Sidebar({ open, onToggle, onNewChat, onSettingsOpen, user, onSignOut }) {
  const { conversations, activeConversationId, selectConversation, deleteConversation, renameConversation, pinConversation } = useChat()
  const { theme, toggleTheme } = useTheme()
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const editRef = useRef(null)

  const filtered = conversations.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())
  )
  const pinned = filtered.filter(c => c.pinned)
  const recent = filtered.filter(c => !c.pinned)

  const startEdit = (c, e) => {
    e.stopPropagation()
    setEditingId(c.id)
    setEditTitle(c.title)
    setTimeout(() => editRef.current?.focus(), 50)
  }

  const commitEdit = async (id) => {
    if (editTitle.trim()) await renameConversation(id, editTitle.trim())
    setEditingId(null)
  }

  const ConvItem = ({ conv, index }) => (
    <div
      key={conv.id}
      className={`conv-item ${conv.id === activeConversationId ? 'conv-item-active' : ''}`}
      style={{ animationDelay: `${index * 0.04}s` }}
      onClick={() => selectConversation(conv.id)}
      id={`conv-${conv.id}`}
    >
      {editingId === conv.id ? (
        <input
          ref={editRef}
          className="conv-edit-input"
          value={editTitle}
          onChange={e => setEditTitle(e.target.value)}
          onBlur={() => commitEdit(conv.id)}
          onKeyDown={e => { if (e.key === 'Enter') commitEdit(conv.id); if (e.key === 'Escape') setEditingId(null) }}
          onClick={e => e.stopPropagation()}
        />
      ) : (
        <>
          <span className="conv-title">{conv.title}</span>
          <div className="conv-actions">
            <button className="btn-icon conv-action-btn" onClick={e => pinConversation(conv.id, !conv.pinned) && e.stopPropagation()} title={conv.pinned ? 'Unpin' : 'Pin'}>
              <PinIcon />
            </button>
            <button className="btn-icon conv-action-btn" onClick={e => startEdit(conv, e)} title="Rename">
              <EditIcon />
            </button>
            <button className="btn-icon conv-action-btn danger" onClick={e => { e.stopPropagation(); deleteConversation(conv.id) }} title="Delete">
              <TrashIcon />
            </button>
          </div>
        </>
      )}
    </div>
  )

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : 'sidebar-collapsed'}`}>
      {/* Header */}
      <div className="sidebar-header">
        {open && <span className="gradient-text font-semibold" style={{ fontSize: 17 }}>NOVA</span>}
        <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
          {open && (
            <button className="btn-icon" onClick={onNewChat} title="New Chat" id="new-chat-btn">
              <NewChatIcon />
            </button>
          )}
          <button className="btn-icon" onClick={toggleTheme} title="Toggle Theme" id="toggle-theme-btn">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button className="btn-icon" onClick={onToggle} title="Toggle Sidebar" id="toggle-sidebar-btn">
            <MenuIcon />
          </button>
        </div>
      </div>

      {open && (
        <>
          {/* Search */}
          <div className="sidebar-search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, color: 'var(--text-muted)' }}>
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="search-input"
              placeholder="Search conversations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              id="sidebar-search-input"
            />
          </div>

          {/* New Chat Button (prominent) */}
          <button className="new-chat-btn btn-primary" onClick={onNewChat} id="sidebar-new-chat-btn">
            <NewChatIcon /> New Chat
          </button>

          {/* Conversation List */}
          <div className="conv-list scroll-area">
            {pinned.length > 0 && (
              <>
                <div className="conv-section-label">📌 Pinned</div>
                {pinned.map((c, i) => <ConvItem key={c.id} conv={c} index={i} />)}
                <div className="conv-divider" />
              </>
            )}
            {recent.length > 0 && (
              <>
                {pinned.length > 0 && <div className="conv-section-label">Recent</div>}
                {recent.map((c, i) => <ConvItem key={c.id} conv={c} index={i} />)}
              </>
            )}
            {filtered.length === 0 && (
              <div className="conv-empty">
                {search ? 'No results found' : 'No conversations yet.\nStart a new chat!'}
              </div>
            )}
          </div>

          {/* Footer — user info + sign out only */}
          <div className="sidebar-footer">
            <div className="sidebar-user">
              <img src={user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.email}`} alt="avatar" className="user-avatar" />
              <span className="user-email">{user?.email?.split('@')[0]}</span>
              <button className="btn-icon" onClick={onSignOut} title="Sign out" id="signout-btn">
                <LogoutIcon />
              </button>
            </div>
          </div>
        </>
      )}
    </aside>
  )
}
