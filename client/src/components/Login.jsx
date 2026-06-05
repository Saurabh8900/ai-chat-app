import { Bot, CircleCheck, LogIn, Sparkles, Phone, Apple } from "lucide-react";
import { useState } from "react";
import { API_URL } from "../api/client.js";

const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" }
];

export default function Login({ onGoogle, onLogin, onRegister }) {
  const [authTab, setAuthTab] = useState("email"); // email | phone
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) await onRegister(form.name, form.email, form.password);
      else await onLogin(form.email, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendOTP() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/phone/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setOtpSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOTP() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/phone/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ phone, code: otpCode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");
      // Reload page to trigger auth check
      window.location.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <main className="login-screen">
      <section className="login-panel">
        <div className="brand-mark">
          <Bot size={28} />
          <span>AIQuanta</span>
        </div>
        <h1>AIQuanta</h1>
        <p>Free AI platform — study, code, finance, health, business, legal, career, creative. 12 expert modes. Multi-language. Web search. Voice. Fully free.</p>

        {/* Auth Tab Switcher */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${authTab === "email" ? "active" : ""}`}
            onClick={() => { setAuthTab("email"); setError(""); }}
          >
            Email
          </button>
          <button
            className={`auth-tab ${authTab === "phone" ? "active" : ""}`}
            onClick={() => { setAuthTab("phone"); setError(""); setOtpSent(false); }}
          >
            Phone
          </button>
        </div>

        {/* Email Auth */}
        {authTab === "email" && (
          <form className="auth-form" onSubmit={submit}>
            {isRegister && (
              <input placeholder="Name" value={form.name} onChange={(e) => update("name", e.target.value)} />
            )}
            <input placeholder="Email" value={form.email} onChange={(e) => update("email", e.target.value)} />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
            />
            {error && <span className="error-text">{error}</span>}
            <button className="primary-btn wide" disabled={loading}>
              <LogIn size={18} />
              {loading ? "Please wait..." : isRegister ? "Create free account" : "Sign in"}
            </button>
          </form>
        )}

        {/* Phone Auth */}
        {authTab === "phone" && (
          <div className="auth-form">
            {!otpSent ? (
              <>
                <input
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                {error && <span className="error-text">{error}</span>}
                <button className="primary-btn wide" onClick={sendOTP} disabled={loading || !phone.trim()}>
                  <Phone size={18} />
                  {loading ? "Sending..." : "Send OTP Code"}
                </button>
              </>
            ) : (
              <>
                <p className="otp-info">Code sent to {phone}</p>
                <input
                  type="text"
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                />
                {error && <span className="error-text">{error}</span>}
                <button className="primary-btn wide" onClick={verifyOTP} disabled={loading || otpCode.length < 4}>
                  <LogIn size={18} />
                  {loading ? "Verifying..." : "Verify & Sign In"}
                </button>
                <button className="link-btn" onClick={() => { setOtpSent(false); setOtpCode(""); setError(""); }}>
                  Use a different number
                </button>
              </>
            )}
          </div>
        )}

        {/* Social Auth Buttons */}
        <div className="social-auth-divider">
          <span>or continue with</span>
        </div>

        <button className="secondary-btn wide social-btn google-btn" onClick={onGoogle}>
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Continue with Google
        </button>

        <button className="secondary-btn wide social-btn apple-btn" onClick={() => window.location.href = `${API_URL}/api/auth/apple`}>
          <Apple size={18} />
          Continue with Apple
        </button>

        {authTab === "email" && (
          <button className="link-btn" onClick={() => setIsRegister((value) => !value)}>
            {isRegister ? "Use existing account" : "Create a new account — it's free"}
          </button>
        )}

        <div className="login-points">
          <span><CircleCheck size={16} /> 12 expert AI modes</span>
          <span><Sparkles size={16} /> Web search + Voice</span>
          <span><CircleCheck size={16} /> 5 languages</span>
          <span><Sparkles size={16} /> 100% free — no limits</span>
        </div>
      </section>

      <section className="login-preview">
        <div className="preview-bar" />
        <div className="preview-badges">
          {languages.map((lang) => (
            <span key={lang.code} className="lang-preview-badge">{lang.label}</span>
          ))}
        </div>
        <div className="preview-message user">Turn this PDF into a 10-minute study plan.</div>
        <div className="preview-message assistant">
          📚 <strong>Study Mode</strong><br/>
          Summary, flashcards, quiz, and revision checklist are ready.<br/><br/>
          🌐 <em>Verified with 3 web sources (92% confidence)</em>
        </div>
        <div className="preview-modes">
          {["Study", "Code", "Finance", "Health", "Business", "Legal", "Career", "Creative", "Developer"].map((mode) => (
            <span key={mode} className="mode-preview-badge">{mode}</span>
          ))}
        </div>
      </section>
    </main>
  );
}
