import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Coffee,
  Loader2,
  Sun,
  Moon,
  Layers,
  Cpu,
  Zap,
} from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

export default function AuthModal({ onLoginSuccess, theme, onToggleTheme }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
    setSuccessMsg('');
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : { name: formData.name, email: formData.email, password: formData.password };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const text = await response.text();

      if (response.ok) {
        if (isLogin) {
          let userData = null;
          try {
            userData = JSON.parse(text);
          } catch {
            userData = null;
          }

          setSuccessMsg('Welcome back! Opening your workspace...');
          setTimeout(() => {
            onLoginSuccess({
              email: userData?.email || formData.email,
              name:
                userData?.name?.trim() ||
                formData.name?.trim() ||
                formData.email.split('@')[0],
              role: userData?.role || 'USER',
            });
          }, 500);
        } else {
          setSuccessMsg(text || 'Account created successfully! Please sign in.');
          setTimeout(() => {
            setIsLogin(true);
            setSuccessMsg('');
          }, 1100);
        }
      } else {
        setErrorMsg(text || 'Authentication failed. Please check your credentials.');
      }
    } catch {
      setErrorMsg(
        `Could not connect to the backend server (${API_BASE_URL}). Make sure the server is running.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <button
        type="button"
        onClick={onToggleTheme}
        className="icon-btn auth-theme-toggle"
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-label="Toggle color theme"
      >
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      </button>

      <div className="auth-shell animate-fade-up">
        {/* Left Brand Showcase */}
        <section className="auth-hero">
          <div className="auth-brand">
            <div className="brand-mark brand-mark--md">
              <Coffee size={22} />
            </div>
            <div>
              <div className="auth-brand-title">
                JavaForge <span>AI</span>
              </div>
              <div className="auth-brand-sub">Advanced Java Study Studio</div>
            </div>
          </div>

          <div>
            <h1 className="auth-headline">
              Master Advanced Java, <span>faster.</span>
            </h1>
            <p className="auth-lead">
              Your focused AI tutor grounded in Collections, Multithreading, JDBC, Servlets, and
              Exception Handling.
            </p>
          </div>

          {/* Decorative Java Code Window */}
          <div className="auth-code-card" aria-hidden="true">
            <div className="auth-code-bar">
              <div className="auth-code-dots">
                <span style={{ background: '#ef4444' }} />
                <span style={{ background: '#f59e0b' }} />
                <span style={{ background: '#10b981' }} />
              </div>
              <span className="auth-code-file">JavaAssistant.java</span>
            </div>
            <pre className="auth-code-body">
              <code>
                <span className="tok-cm">{'// Instant answers with local KB + Gemini'}</span>
                {'\n'}
                <span className="tok-kw">var</span> answer = assistant
                {'\n'}
                {'  .'}
                <span className="tok-fn">ask</span>(
                <span className="tok-str">&quot;ArrayList vs LinkedList?&quot;</span>)
                {'\n'}
                {'  .'}
                <span className="tok-fn">orElseGet</span>(localKB::<span className="tok-fn">lookup</span>);
              </code>
            </pre>
          </div>

          <div className="auth-features">
            <div className="auth-feature-item">
              <Layers size={16} />
              <div className="auth-feature-title">Collections</div>
              <div className="auth-feature-desc">Lists, Maps, Sets & internals</div>
            </div>
            <div className="auth-feature-item">
              <Cpu size={16} />
              <div className="auth-feature-title">Concurrency</div>
              <div className="auth-feature-desc">Threads, locks & executors</div>
            </div>
            <div className="auth-feature-item">
              <Zap size={16} />
              <div className="auth-feature-title">Web & Data</div>
              <div className="auth-feature-desc">JDBC, Servlets & exceptions</div>
            </div>
          </div>
        </section>

        {/* Right Auth Form */}
        <section className="auth-form-panel">
          <div className="auth-mobile-brand">
            <div className="brand-mark brand-mark--sm">
              <Coffee size={18} />
            </div>
            <div className="auth-mobile-brand-name">
              JavaForge <span>AI</span>
            </div>
          </div>
          <h2 className="auth-form-title">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-form-sub">
            {isLogin
              ? 'Sign in to continue your Advanced Java session.'
              : 'Get instant access to the Advanced Java AI studio.'}
          </p>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`auth-tab ${isLogin ? 'is-active' : ''}`}
              onClick={() => switchMode(true)}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={`auth-tab ${!isLogin ? 'is-active' : ''}`}
              onClick={() => switchMode(false)}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="auth-alert auth-alert--success" role="status">
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {!isLogin && (
              <div className="field-group">
                <label htmlFor="auth-name" className="field-label">
                  Full Name
                </label>
                <div className="field-control">
                  <span className="field-icon">
                    <User size={16} />
                  </span>
                  <input
                    id="auth-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Alex Sharma"
                    required={!isLogin}
                    className="field-input"
                  />
                </div>
              </div>
            )}

            <div className="field-group">
              <label htmlFor="auth-email" className="field-label">
                Email Address
              </label>
              <div className="field-control">
                <span className="field-icon">
                  <Mail size={16} />
                </span>
                <input
                  id="auth-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="field-input"
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="auth-password" className="field-label">
                Password
              </label>
              <div className="field-control">
                <span className="field-icon">
                  <Lock size={16} />
                </span>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  className="field-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="field-eye"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {!isLogin && (
                <span className="field-hint">
                  At least 8 characters with one uppercase letter and one special character.
                </span>
              )}
            </div>

            <button type="submit" disabled={loading} className="auth-submit">
              {loading ? (
                <>
                  <Loader2 size={17} className="spinner" />
                  <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <span>{isLogin ? 'Sign In to Workspace' : 'Create Account'}</span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p className="auth-footer-note">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(!isLogin)}
              className="auth-footer-link"
            >
              {isLogin ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}
