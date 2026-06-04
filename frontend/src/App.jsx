import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ChatProvider } from './context/ChatContext'
import { ThemeProvider } from './context/ThemeContext'
import ClickSpark from './components/ReactBits/ClickSpark'
import { MotionConfig } from 'motion/react'
import Landing from './pages/Landing'
import Chat from './pages/Chat'
import AuthCallback from './pages/AuthCallback'

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <ClickSpark sparkColor="var(--accent-cyan)" sparkCount={10}>
        <BrowserRouter>
          <AuthProvider>
            <ChatProvider>
          <Routes>
            <Route path="/"              element={<Landing />} />
            <Route path="/chat"          element={<Chat />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="*"              element={<Navigate to="/" replace />} />
          </Routes>
            </ChatProvider>
          </AuthProvider>
        </BrowserRouter>
        </ClickSpark>
      </MotionConfig>
    </ThemeProvider>
  )
}
