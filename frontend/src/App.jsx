import { useState, useRef } from 'react';
import { UploadCloud, Leaf, AlertCircle, Microscope, ShieldCheck, Zap, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';

const PLANTS = ['Apple', 'Blueberry', 'Cherry', 'Corn', 'Grape', 'Orange', 'Peach', 'Pepper', 'Potato', 'Raspberry', 'Soybean', 'Squash', 'Strawberry', 'Tomato'];

function App() {
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [confidencePct, setConfidencePct] = useState(0);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const handleFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, WEBP).');
      return;
    }
    setError(null);
    setResult(null);
    setConfidencePct(0);
    setImagePreview(URL.createObjectURL(file));
    uploadImage(file);
  };

  const uploadImage = async (file) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
      // Animate confidence bar after a tiny delay
      setTimeout(() => setConfidencePct(data.confidence), 100);
    } catch (err) {
      setError(err.message || 'Failed to connect to the server. Make sure the FastAPI backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setImagePreview(null);
    setResult(null);
    setError(null);
    setConfidencePct(0);
    if (inputRef.current) inputRef.current.value = '';
  };

  const confidenceClass = confidencePct >= 80 ? '' : confidencePct >= 50 ? 'medium' : 'low';

  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <a href="#" className="navbar-brand">
          <div className="navbar-logo-box">
            <Leaf size={20} color="#000" strokeWidth={3} />
          </div>
          <span className="navbar-title">Leaf<span>Lens</span></span>
        </a>
        <ul className="navbar-links">
          <li><a href="#scanner">Scanner</a></li>
          <li><a href="#plants">Supported Plants</a></li>
          <li><a href="#scanner" className="nav-cta">Try Now</a></li>
        </ul>
      </nav>

      {/* HERO */}
      <section style={{ borderBottom: '3px solid #000' }}>
        <div className="hero">
          <div className="hero-text">
            <div className="hero-badge">🌿 AI-Powered Plant Health</div>
            <h1>
              Detect Leaf<br />
              <span>Disease</span><br />
              Instantly.
            </h1>
            <p className="hero-desc">
              Upload a photo of any plant leaf and our VGG19-based deep learning model will identify the disease — or confirm it's perfectly healthy — in under 3 seconds.
            </p>
            <div className="hero-actions">
              <a href="#scanner" className="btn-primary">
                <Microscope size={18} /> Scan a Leaf
              </a>
              <a href="#plants" className="btn-outline">
                <Leaf size={18} /> 14 Plant Types
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card">
              <div className="hero-card-header">
                <ShieldCheck size={18} /> Model Stats
              </div>
              <div className="hero-stat-grid">
                <div className="hero-stat">
                  <div className="stat-number">38</div>
                  <div className="stat-label">Disease Classes</div>
                </div>
                <div className="hero-stat">
                  <div className="stat-number">14</div>
                  <div className="stat-label">Plant Types</div>
                </div>
                <div className="hero-stat">
                  <div className="stat-number">VGG19</div>
                  <div className="stat-label">Architecture</div>
                </div>
                <div className="hero-stat">
                  <div className="stat-number">256px</div>
                  <div className="stat-label">Input Size</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES STRIP */}
      <div className="features-strip">
        {[
          { icon: <Zap size={18} color="#2ECC71" />, label: 'Instant Results' },
          { icon: <ShieldCheck size={18} color="#2ECC71" />, label: '38 Disease Types' },
          { icon: <Microscope size={18} color="#2ECC71" />, label: 'VGG19 Deep Learning' },
          { icon: <Leaf size={18} color="#2ECC71" />, label: '14 Plant Species' },
          { icon: <CheckCircle2 size={18} color="#2ECC71" />, label: 'PlantVillage Dataset' },
        ].map(({ icon, label }) => (
          <div className="feature-item" key={label}>
            {icon}
            {label}
          </div>
        ))}
      </div>

      {/* SCANNER SECTION */}
      <section id="scanner">
        <div className="section-wrapper">
          <div className="section-header">
            <div className="section-tag">AI Leaf Scanner</div>
            <h2>Upload Your Leaf Image</h2>
          </div>

          {error && (
            <div className="error-box">
              <AlertCircle size={24} />
              {error}
            </div>
          )}

          <div className="scanner-layout">
            {/* Upload zone — hide after result */}
            {!result && (
              <div
                className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => !loading && inputRef.current.click()}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleChange}
                  disabled={loading}
                />
                {loading ? (
                  <div className="loading-overlay" style={{ border: 'none', background: 'transparent', color: '#000' }}>
                    <div className="spinner" style={{ borderTopColor: '#000' }} />
                    <div className="loading-text" style={{ color: '#000' }}>Analyzing Leaf…</div>
                  </div>
                ) : (
                  <>
                    <div className="upload-icon-ring">
                      <UploadCloud size={38} strokeWidth={1.5} />
                    </div>
                    <div className="upload-title">Drop Leaf Image Here</div>
                    <div className="upload-sub">or click to browse files</div>
                    <div className="upload-formats">
                      {['PNG', 'JPG', 'WEBP'].map(f => <span className="format-tag" key={f}>{f}</span>)}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* How it works */}
            {!result && (
              <div className="how-it-works">
                <h3>How It Works</h3>
                {[
                  { n: '01', title: 'Upload', desc: 'Drop or select a clear photo of the plant leaf.' },
                  { n: '02', title: 'AI Analysis', desc: 'Our VGG19 model processes 256×256 pixel features.' },
                  { n: '03', title: 'Get Results', desc: 'Disease name, confidence score, and health status.' },
                ].map(s => (
                  <div className="step-item" key={s.n}>
                    <div className="step-number">{s.n}</div>
                    <div className="step-content">
                      <strong>{s.title}</strong>
                      <p>{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Result Card */}
            {result && imagePreview && (
              <div className="result-wrapper">
                <div className={`result-topbar ${result.is_healthy ? 'result-status-healthy' : 'result-status-disease'}`}>
                  <div className="result-status-badge">
                    {result.is_healthy
                      ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle2 size={20} /> Healthy Plant Detected</span>
                      : <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><XCircle size={20} /> Disease Detected</span>
                    }
                  </div>
                  <button
                    className="btn-scan-again"
                    onClick={resetState}
                    style={{ background: '#000', color: '#fff' }}
                  >
                    <RefreshCw size={16} style={{ display: 'inline', marginRight: '0.4rem' }} />
                    Scan Another
                  </button>
                </div>

                <div className="result-body">
                  <div className="result-image-panel">
                    <img src={imagePreview} alt="Scanned leaf" className="result-img" />
                  </div>

                  <div className="result-info-panel">
                    <div>
                      <div className="result-label">Detected Condition</div>
                      <div className="result-disease-name">{result.prediction}</div>
                    </div>

                    <div>
                      <div className="result-label">AI Confidence — {result.confidence}%</div>
                      <div className="confidence-track">
                        <div
                          className={`confidence-fill ${confidenceClass}`}
                          style={{ width: `${confidencePct}%` }}
                        />
                        <div className="confidence-label">{result.confidence}%</div>
                      </div>
                    </div>

                    <div>
                      <div className="result-label">Raw Class</div>
                      <code style={{ fontSize: '0.85rem', background: '#f0f0e8', padding: '0.3rem 0.6rem', border: '2px solid #000', display: 'inline-block' }}>
                        {result.raw_class}
                      </code>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SUPPORTED PLANTS */}
      <section id="plants" className="plants-section">
        <div className="plants-inner">
          <h2>Supported Plant Species</h2>
          <div className="plants-grid">
            {PLANTS.map(p => (
              <div className="plant-chip" key={p}>{p}</div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <p>Built with <span>FastAPI</span> + <span>React</span> + <span>TensorFlow VGG19</span> &nbsp;·&nbsp; PlantVillage Dataset &nbsp;·&nbsp; 38 Disease Classes</p>
      </footer>
    </>
  );
}

export default App;
