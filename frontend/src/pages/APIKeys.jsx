// frontend/src/pages/APIKeys.jsx
/**
 * API Key Management Page
 * ========================
 * - List all API keys (prefix only, never the full key)
 * - Create a new key (shows full key ONCE in a modal)
 * - Revoke a key (with confirmation)
 */

import { useState, useEffect } from "react";
import { keyAPI } from "../services/api";

function Badge({ text, color }) {
  return (
    <span style={{
      background: `${color}20`, color, fontSize: "10px", fontWeight: "700",
      padding: "3px 8px", borderRadius: "4px", letterSpacing: "1px",
    }}>{text}</span>
  );
}

// ── One-Time Key Display Modal ────────────────────────────────────────────────
function KeyRevealModal({ keyData, onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(keyData.full_key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000000cc",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, fontFamily: "'JetBrains Mono', monospace",
    }}>
      <div style={{
        background: "#0a1628", border: "1px solid #00ff8840",
        borderRadius: "16px", padding: "32px", maxWidth: "560px", width: "90%",
      }}>
        <div style={{ fontSize: "24px", marginBottom: "8px" }}>🗝️</div>
        <h2 style={{ color: "#00ff88", margin: "0 0 8px", fontSize: "18px" }}>
          API Key Created
        </h2>
        <p style={{ color: "#ff8844", fontSize: "13px", margin: "0 0 20px", lineHeight: "1.6" }}>
          ⚠️ Copy this key NOW. It will never be shown again.
          We only store a hash — even we can't retrieve it.
        </p>

        <div style={{
          background: "#060e1a", border: "1px solid #1a2a3a", borderRadius: "8px",
          padding: "14px 16px", marginBottom: "16px",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
        }}>
          <code style={{ fontSize: "13px", color: "#00ff88", wordBreak: "break-all", flex: 1 }}>
            {keyData.full_key}
          </code>
          <button onClick={handleCopy} style={{
            background: copied ? "#00ff8820" : "#1a2a3a",
            border: "none", borderRadius: "6px", padding: "6px 14px",
            color: copied ? "#00ff88" : "#aaccee", cursor: "pointer",
            fontSize: "12px", fontFamily: "inherit", flexShrink: 0,
          }}>
            {copied ? "✓ Copied!" : "Copy"}
          </button>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
          <Badge text={keyData.environment.toUpperCase()} color="#00aaff" />
          {keyData.scopes?.map(s => <Badge key={s} text={s} color="#667788" />)}
        </div>

        <button onClick={onClose} style={{
          width: "100%", background: "#1a2a3a", border: "none",
          borderRadius: "8px", padding: "12px", color: "#aaccee",
          cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
        }}>
          I've saved the key — Close
        </button>
      </div>
    </div>
  );
}

// ── Create Key Form ───────────────────────────────────────────────────────────
function CreateKeyForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({
    name: "", description: "", environment: "live", rate_limit_per_minute: 60,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCreate = async () => {
    if (!form.name.trim()) return setError("Name is required");
    setLoading(true);
    try {
      const res = await keyAPI.create(form);
      onCreated(res.data);
    } catch (e) {
      setError(e.response?.data?.detail || "Failed to create key");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%", background: "#060e1a", border: "1px solid #1a2a3a",
    borderRadius: "8px", padding: "10px 12px", color: "#e0e8f0",
    fontSize: "13px", fontFamily: "inherit", outline: "none", boxSizing: "border-box",
    marginBottom: "12px",
  };

  return (
    <div style={{
      background: "#0d2040", border: "1px solid #00aaff30",
      borderRadius: "12px", padding: "24px", marginBottom: "24px",
    }}>
      <h3 style={{ color: "#e0e8f0", margin: "0 0 16px", fontSize: "15px" }}>Create New API Key</h3>

      {error && <div style={{ color: "#ff6666", fontSize: "12px", marginBottom: "12px" }}>{error}</div>}

      <input style={inputStyle} placeholder="Key name (e.g. Production Backend)"
        value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
      <input style={inputStyle} placeholder="Description (optional)"
        value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <select style={{ ...inputStyle, marginBottom: 0 }} value={form.environment}
          onChange={e => setForm(p => ({ ...p, environment: e.target.value }))}>
          <option value="live">🟢 Live</option>
          <option value="test">🧪 Test</option>
        </select>
        <input type="number" style={{ ...inputStyle, marginBottom: 0 }}
          placeholder="Rate limit (req/min)" value={form.rate_limit_per_minute}
          onChange={e => setForm(p => ({ ...p, rate_limit_per_minute: +e.target.value }))} />
      </div>

      <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
        <button onClick={handleCreate} disabled={loading} style={{
          background: "linear-gradient(135deg, #00ff88, #00aaff)", border: "none",
          borderRadius: "8px", padding: "10px 24px", color: "#000",
          fontSize: "13px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
        }}>
          {loading ? "Creating..." : "Generate Key"}
        </button>
        <button onClick={onCancel} style={{
          background: "transparent", border: "1px solid #1a2a3a",
          borderRadius: "8px", padding: "10px 20px", color: "#667788",
          fontSize: "13px", cursor: "pointer", fontFamily: "inherit",
        }}>Cancel</button>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function APIKeysPage() {
  const [keys, setKeys] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newKeyData, setNewKeyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState(null);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      const res = await keyAPI.list();
      setKeys(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleCreated = (data) => {
    setNewKeyData(data);
    setShowForm(false);
    loadKeys();
  };

  const handleRevoke = async (keyId, keyName) => {
    if (!window.confirm(`Revoke "${keyName}"? This cannot be undone.`)) return;
    setRevoking(keyId);
    try {
      await keyAPI.revoke(keyId);
      loadKeys();
    } catch (e) { console.error(e); }
    finally { setRevoking(null); }
  };

  return (
    <div style={{ padding: "32px", maxWidth: "900px", fontFamily: "'JetBrains Mono', monospace" }}>
      {newKeyData && <KeyRevealModal keyData={newKeyData} onClose={() => setNewKeyData(null)} />}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "22px", color: "#e0e8f0" }}>API Keys</h1>
          <p style={{ margin: "4px 0 0", color: "#445566", fontSize: "13px" }}>
            {keys.filter(k => k.is_active).length} active keys
          </p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} style={{
            background: "linear-gradient(135deg, #00ff88, #00aaff)", border: "none",
            borderRadius: "8px", padding: "10px 20px", color: "#000",
            fontSize: "13px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
          }}>
            + Create Key
          </button>
        )}
      </div>

      {showForm && <CreateKeyForm onCreated={handleCreated} onCancel={() => setShowForm(false)} />}

      {loading ? (
        <div style={{ color: "#445566", fontSize: "13px" }}>Loading keys...</div>
      ) : keys.length === 0 ? (
        <div style={{ background: "#0a1628", border: "1px dashed #1a2a3a", borderRadius: "12px",
          padding: "48px", textAlign: "center" }}>
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>🗝️</div>
          <div style={{ color: "#445566", fontSize: "14px" }}>No API keys yet. Create one to get started.</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {keys.map(key => (
            <div key={key.id} style={{
              background: "#0a1628",
              border: `1px solid ${key.is_active ? "#1a2a3a" : "#1a0808"}`,
              borderRadius: "12px", padding: "20px",
              opacity: key.is_active ? 1 : 0.5,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                    <span style={{ fontWeight: "700", color: "#e0e8f0", fontSize: "15px" }}>{key.name}</span>
                    <Badge text={key.environment.toUpperCase()} color={key.environment === "live" ? "#00ff88" : "#ffaa00"} />
                    {!key.is_active && <Badge text="REVOKED" color="#ff4444" />}
                  </div>
                  <code style={{ fontSize: "12px", color: "#445566", background: "#060e1a",
                    padding: "4px 10px", borderRadius: "4px" }}>
                    {key.key_prefix}••••••••••••••
                  </code>
                  <div style={{ display: "flex", gap: "20px", marginTop: "10px" }}>
                    <span style={{ fontSize: "12px", color: "#445566" }}>
                      {key.total_requests.toLocaleString()} total requests
                    </span>
                    <span style={{ fontSize: "12px", color: "#445566" }}>
                      {key.rate_limit_per_minute} req/min limit
                    </span>
                    {key.last_used_at && (
                      <span style={{ fontSize: "12px", color: "#445566" }}>
                        Last used: {new Date(key.last_used_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {key.is_active && (
                  <button onClick={() => handleRevoke(key.id, key.name)}
                    disabled={revoking === key.id}
                    style={{
                      background: "transparent", border: "1px solid #1a2a3a",
                      borderRadius: "6px", padding: "6px 14px",
                      color: "#667788", cursor: "pointer", fontSize: "12px",
                      fontFamily: "inherit", marginLeft: "16px",
                    }}>
                    {revoking === key.id ? "Revoking..." : "Revoke"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
