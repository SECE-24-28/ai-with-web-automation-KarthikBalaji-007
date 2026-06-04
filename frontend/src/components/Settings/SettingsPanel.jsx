import { useChat } from '../../context/ChatContext'
import './SettingsPanel.css'

const CloseIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>

export default function SettingsPanel({ open, onClose }) {
  const { models, settings, updateSettings } = useChat()

  return (
    <>
      <div className={`settings-overlay ${open ? 'overlay-visible' : ''}`} onClick={onClose} />
      <aside className={`settings-panel ${open ? 'panel-open' : ''}`}>
        <div className="settings-header">
          <h2 className="settings-title">Settings</h2>
          <button className="btn-icon" onClick={onClose} id="close-settings-btn"><CloseIcon /></button>
        </div>

        <div className="settings-body scroll-area">
          {/* Model Selector */}
          <div className="settings-section">
            <label className="settings-label">Model</label>
            <div className="model-list">
              {(models.length ? models : [
                { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'Fast & efficient', tier: 'fast' },
                { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', description: 'Most capable', tier: 'pro' },
              ]).map(model => (
                <button
                  key={model.id}
                  className={`model-option ${settings.model === model.id ? 'model-selected' : ''}`}
                  onClick={() => updateSettings({ model: model.id })}
                  id={`model-${model.id}`}
                >
                  <div className="model-info">
                    <span className="model-name">{model.name}</span>
                    <span className="model-desc">{model.description}</span>
                  </div>
                  <span className={`badge badge-${model.tier === 'pro' ? 'violet' : 'cyan'}`}>
                    {model.tier}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Temperature */}
          <div className="settings-section">
            <label className="settings-label">
              Temperature
              <span className="settings-value">{settings.temperature.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min="0" max="1" step="0.1"
              value={settings.temperature}
              onChange={e => updateSettings({ temperature: parseFloat(e.target.value) })}
              className="temperature-slider"
              id="temperature-slider"
            />
            <div className="slider-labels">
              <span>Precise</span><span>Balanced</span><span>Creative</span>
            </div>
          </div>

          {/* System Prompt */}
          <div className="settings-section">
            <label className="settings-label">System Prompt</label>
            <p className="settings-hint">Give NOVA a persona or set rules for the conversation.</p>
            <textarea
              className="system-prompt-input"
              placeholder="You are a helpful expert in..."
              value={settings.systemPrompt}
              onChange={e => updateSettings({ systemPrompt: e.target.value })}
              rows={5}
              id="system-prompt-input"
            />
            <button
              className="btn-ghost clear-btn"
              onClick={() => updateSettings({ systemPrompt: '' })}
              disabled={!settings.systemPrompt}
            >
              Clear
            </button>
          </div>

          {/* Presets */}
          <div className="settings-section">
            <label className="settings-label">Quick Presets</label>
            <div className="preset-list">
              {[
                { label: '👨‍💻 Coder', prompt: 'You are an expert software engineer. Provide concise, production-quality code with explanations.' },
                { label: '✍️ Writer', prompt: 'You are a creative writing assistant. Help craft engaging, vivid, and original content.' },
                { label: '🎓 Teacher', prompt: 'You are a patient teacher. Explain concepts clearly with examples, adapting to the learner\'s level.' },
                { label: '🔍 Analyst', prompt: 'You are a data analyst. Provide structured, evidence-based analysis with clear conclusions.' },
              ].map(preset => (
                <button
                  key={preset.label}
                  className="preset-chip btn-ghost"
                  onClick={() => updateSettings({ systemPrompt: preset.prompt })}
                  id={`preset-${preset.label}`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
