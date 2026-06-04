import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    // With PKCE flow (supabase-js v2 default), the callback URL contains ?code=...
    // The library exchanges this automatically when we call getSession() or listen to auth state.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        navigate('/chat', { replace: true })
      } else if (event === 'SIGNED_OUT') {
        navigate('/', { replace: true })
      }
    })

    // Also check immediately if a session already exists (e.g., page refresh)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/chat', { replace: true })
    })

    return () => subscription.unsubscribe()
  }, [navigate])

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', background: 'var(--bg-base)',
      flexDirection: 'column', gap: 16,
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: '50%',
        border: '2px solid rgba(255,255,255,0.08)',
        borderTopColor: '#8B5CF6',
        animation: 'spin 0.9s linear infinite',
      }} />
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, fontFamily: 'Inter, sans-serif' }}>
        Signing you in to NOVA...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

