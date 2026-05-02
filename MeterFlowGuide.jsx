import { useState } from "react";

const days = [
  {
    day: "Day 1–2",
    title: "Foundation & Auth",
    subtitle: "Project setup, JWT login, API key generation",
    status: "current",
    color: "#00ff88",
    icon: "🔐",
    topics: [
      { label: "FastAPI project structure", done: true },
      { label: "PostgreSQL + MongoDB + Redis setup", done: true },
      { label: "User model (UUID, roles, plans)", done: true },
      { label: "Password hashing with bcrypt", done: true },
      { label: "JWT access + refresh tokens", done: true },
      { label: "Role-Based Access Control (RBAC)", done: true },
      { label: "API key generation (SHA-256 hashing)", done: true },
      { label: "Rate limit middleware (Redis)", done: true },
    ],
    files: [
      "backend/main.py",
      "backend/config/settings.py",
      "backend/config/database.py",
      "backend/models/user_model.py",
      "backend/models/apikey_model.py",
      "backend/models/billing_model.py",
      "backend/services/auth_service.py",
      "backend/services/apikey_service.py",
      "backend/middleware/rate_limiter.py",
      "backend/routes/auth_routes.py",
      "backend/routes/apikey_routes.py",
      "backend/controllers/schemas.py",
    ],
  },
  {
    day: "Day 3",
    title: "Usage Tracking & Logging",
    subtitle: "Log every API request, store in MongoDB",
    status: "upcoming",
    color: "#00aaff",
    icon: "📊",
    topics: [
      { label: "Request logging middleware", done: false },
      { label: "MongoDB log storage", done: false },
      { label: "Async logging with Celery", done: false },
      { label: "Usage counter per user/key", done: false },
      { label: "Log search & filtering API", done: false },
    ],
    files: [
      "backend/middleware/request_logger.py",
      "backend/models/log_model.py (MongoDB)",
      "backend/services/logging_service.py",
      "backend/tasks/log_tasks.py (Celery)",
    ],
  },
  {
    day: "Day 4",
    title: "Billing Engine",
    subtitle: "Calculate costs, generate monthly invoices",
    status: "upcoming",
    color: "#ffaa00",
    icon: "💳",
    topics: [
      { label: "Usage-based cost calculation", done: false },
      { label: "Monthly billing aggregation", done: false },
      { label: "Invoice generation", done: false },
      { label: "Billing tier enforcement", done: false },
      { label: "Overage alerts", done: false },
    ],
    files: [
      "backend/services/billing_service.py",
      "backend/routes/billing_routes.py",
      "backend/tasks/billing_tasks.py",
    ],
  },
  {
    day: "Day 5",
    title: "Analytics Dashboard API",
    subtitle: "Latency, error rates, usage graphs",
    status: "upcoming",
    color: "#aa00ff",
    icon: "📈",
    topics: [
      { label: "Aggregation queries (MongoDB)", done: false },
      { label: "Request latency percentiles (p50/p95/p99)", done: false },
      { label: "Error rate tracking", done: false },
      { label: "Daily/weekly/monthly trends", done: false },
      { label: "Per-API-key analytics", done: false },
    ],
    files: [
      "backend/services/analytics_service.py",
      "backend/routes/analytics_routes.py",
    ],
  },
  {
    day: "Day 6–7",
    title: "React Frontend",
    subtitle: "Dashboard, auth UI, key management",
    status: "upcoming",
    color: "#ff4488",
    icon: "⚛️",
    topics: [
      { label: "React + Vite setup", done: false },
      { label: "Login / Signup pages", done: false },
      { label: "API key management UI", done: false },
      { label: "Usage charts (Recharts)", done: false },
      { label: "JWT token management (Zustand)", done: false },
    ],
    files: [
      "frontend/src/pages/Login.jsx",
      "frontend/src/pages/Dashboard.jsx",
      "frontend/src/pages/APIKeys.jsx",
      "frontend/src/components/UsageChart.jsx",
      "frontend/src/store/authStore.js",
    ],
  },
  {
    day: "Day 8+",
    title: "Advanced Features",
    subtitle: "Stripe, webhooks, multi-tenancy, playground",
    status: "upcoming",
    color: "#ff6600",
    icon: "🚀",
    topics: [
      { label: "Stripe payment integration", done: false },
      { label: "Webhook billing alerts", done: false },
      { label: "Multi-tenant architecture", done: false },
      { label: "API playground (Swagger++)", done: false },
      { label: "Email notifications (SendGrid)", done: false },
    ],
    files: [
      "backend/services/stripe_service.py",
      "backend/routes/webhook_routes.py",
      "backend/services/tenant_service.py",
    ],
  },
];

const postmanTests = [
  {
    step: "1",
    name: "Register User",
    method: "POST",
    url: "http://localhost:8000/api/v1/auth/signup",
    body: `{
  "email": "dev@example.com",
  "username": "dev_user",
  "password": "SecurePass123",
  "full_name": "Dev User"
}`,
    expected: "201 Created — returns user profile (no password!)",
  },
  {
    step: "2",
    name: "Login",
    method: "POST",
    url: "http://localhost:8000/api/v1/auth/login",
    body: `{
  "email": "dev@example.com",
  "password": "SecurePass123"
}`,
    expected: "200 OK — returns access_token + refresh_token. Save these!",
  },
  {
    step: "3",
    name: "Get My Profile",
    method: "GET",
    url: "http://localhost:8000/api/v1/auth/me",
    headers: "Authorization: Bearer <access_token>",
    body: null,
    expected: "200 OK — returns your user profile",
  },
  {
    step: "4",
    name: "Create API Key",
    method: "POST",
    url: "http://localhost:8000/api/v1/keys/",
    headers: "Authorization: Bearer <access_token>",
    body: `{
  "name": "My Production Key",
  "environment": "live",
  "rate_limit_per_minute": 60
}`,
    expected: "201 Created — returns full_key (SAVE IT! Shown only once)",
  },
  {
    step: "5",
    name: "List API Keys",
    method: "GET",
    url: "http://localhost:8000/api/v1/keys/",
    headers: "Authorization: Bearer <access_token>",
    body: null,
    expected: "200 OK — returns list of keys (prefix only, no full key)",
  },
  {
    step: "6",
    name: "Test Rate Limiting",
    method: "GET",
    url: "http://localhost:8000/api/v1/auth/me",
    headers: "Send 61+ requests in 1 minute",
    body: null,
    expected: "429 Too Many Requests — with X-RateLimit headers",
  },
];

const concepts = [
  {
    title: "JWT Tokens",
    icon: "🎫",
    simple: "Like a hotel keycard — prove identity once, use everywhere",
    technical: "Signed payload with exp, sub, jti claims. HS256 algorithm. Stateless.",
    interview: "JWT vs Sessions — JWT is stateless (no DB lookup per request), great for microservices",
  },
  {
    title: "bcrypt Hashing",
    icon: "🔒",
    simple: "Turns 'mypassword' into a scrambled code that can never be reversed",
    technical: "Adaptive hashing with auto-salting. Cost factor slows brute force attacks.",
    interview: "Why not MD5/SHA256 for passwords? They're too fast — bcrypt's slowness is a feature",
  },
  {
    title: "API Key Security",
    icon: "🗝️",
    simple: "Like a physical key — only shown once, then only a fingerprint (hash) is kept",
    technical: "SHA-256 hash stored (not bcrypt — need fast lookup). Key prefix for UI display.",
    interview: "Stripe/GitHub pattern: prefix for identification, hash for verification, full key never stored",
  },
  {
    title: "Rate Limiting",
    icon: "🚦",
    simple: "Traffic light for your API — stops one user from flooding the server",
    technical: "Fixed Window Counter in Redis. INCR + EXPIRE. 429 response with Retry-After header.",
    interview: "Algorithms: Fixed Window, Sliding Window, Token Bucket, Leaky Bucket — trade-offs between accuracy and complexity",
  },
  {
    title: "RBAC",
    icon: "👮",
    simple: "Different ID badges = different access levels in a building",
    technical: "Enum roles in DB + dependency injection guards + 403 on violation",
    interview: "RBAC vs ABAC (Attribute-Based) — RBAC is simpler, ABAC is more granular (used by AWS IAM)",
  },
  {
    title: "Connection Pooling",
    icon: "🏊",
    simple: "Keep 10 database connections open instead of creating one per request",
    technical: "SQLAlchemy pool_size=10, max_overflow=20, pool_pre_ping=True",
    interview: "Without pooling, each request opens/closes a DB connection — expensive. Pool reuses connections.",
  },
];

const setupSteps = [
  { cmd: "mkdir meterflow && cd meterflow", desc: "Create project directory" },
  { cmd: "python -m venv venv && source venv/bin/activate", desc: "Create virtual environment" },
  { cmd: "pip install -r backend/requirements.txt", desc: "Install Python dependencies" },
  { cmd: "cp backend/.env.example backend/.env", desc: "Create .env from template" },
  { cmd: "docker-compose up -d", desc: "Start PostgreSQL, MongoDB, Redis" },
  { cmd: "cd backend && uvicorn main:app --reload", desc: "Start FastAPI server (hot reload)" },
  { cmd: "# Open http://localhost:8000/docs", desc: "View auto-generated Swagger docs" },
];

const methodColors = {
  GET: "#00cc88",
  POST: "#0088ff",
  DELETE: "#ff4444",
  PATCH: "#ffaa00",
};

export default function MeterFlowGuide() {
  const [activeDay, setActiveDay] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [copiedCmd, setCopiedCmd] = useState(null);
  const [activeConcept, setActiveConcept] = useState(0);

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const selectedDay = days[activeDay];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#070c14",
      color: "#e0e8f0",
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
      padding: "0",
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #0a1628 0%, #0d2040 50%, #0a1628 100%)",
        borderBottom: "1px solid #00ff8820",
        padding: "32px 40px",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: "radial-gradient(circle at 20% 50%, #00ff8808 0%, transparent 50%), radial-gradient(circle at 80% 20%, #0088ff08 0%, transparent 50%)",
        }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "8px" }}>
            <div style={{
              background: "linear-gradient(135deg, #00ff88, #00aaff)",
              borderRadius: "12px",
              width: "48px", height: "48px",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "24px",
            }}>⚡</div>
            <div>
              <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "700", letterSpacing: "-0.5px",
                background: "linear-gradient(90deg, #00ff88, #00aaff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                MeterFlow
              </h1>
              <div style={{ color: "#668899", fontSize: "13px", letterSpacing: "2px", textTransform: "uppercase" }}>
                Usage-Based API Billing Platform
              </div>
            </div>
          </div>
          <p style={{ margin: "16px 0 0", color: "#8899aa", fontSize: "14px", maxWidth: "600px", lineHeight: "1.6" }}>
            Complete production-grade SaaS blueprint. Full-stack FastAPI + React + PostgreSQL + MongoDB + Redis.
            Built with real-world patterns used at Stripe, GitHub, and AWS.
          </p>
          <div style={{ display: "flex", gap: "24px", marginTop: "20px" }}>
            {[
              { label: "Tech Stack", value: "FastAPI + React" },
              { label: "Databases", value: "PG + Mongo + Redis" },
              { label: "Days", value: "8+ Day Plan" },
              { label: "Pattern", value: "Production-Grade" },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "12px", color: "#556677", marginBottom: "2px" }}>{stat.label}</div>
                <div style={{ fontSize: "13px", color: "#00ff88", fontWeight: "600" }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: "flex", gap: "4px", padding: "16px 40px 0",
        borderBottom: "1px solid #1a2535",
        background: "#080d18",
      }}>
        {[
          { id: "overview", label: "📅 Roadmap" },
          { id: "setup", label: "⚙️ Setup" },
          { id: "postman", label: "🧪 Test Guide" },
          { id: "concepts", label: "🎓 Concepts" },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            background: activeTab === tab.id ? "#0d2040" : "transparent",
            border: "none",
            borderBottom: activeTab === tab.id ? "2px solid #00ff88" : "2px solid transparent",
            color: activeTab === tab.id ? "#00ff88" : "#556677",
            padding: "10px 20px",
            cursor: "pointer",
            fontSize: "13px",
            fontFamily: "inherit",
            fontWeight: activeTab === tab.id ? "600" : "400",
            transition: "all 0.2s",
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "32px 40px", maxWidth: "1200px" }}>

        {/* ROADMAP TAB */}
        {activeTab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "24px" }}>
            {/* Day Selector */}
            <div>
              <div style={{ fontSize: "11px", color: "#445566", letterSpacing: "2px", marginBottom: "12px", textTransform: "uppercase" }}>
                Build Schedule
              </div>
              {days.map((day, i) => (
                <button key={i} onClick={() => setActiveDay(i)} style={{
                  width: "100%", textAlign: "left",
                  background: activeDay === i ? `${day.color}12` : "transparent",
                  border: activeDay === i ? `1px solid ${day.color}40` : "1px solid transparent",
                  borderRadius: "10px",
                  padding: "14px 16px",
                  cursor: "pointer",
                  marginBottom: "6px",
                  transition: "all 0.2s",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ fontSize: "20px" }}>{day.icon}</span>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "11px", color: day.color, fontWeight: "700", letterSpacing: "1px" }}>
                          {day.day}
                        </span>
                        {day.status === "current" && (
                          <span style={{
                            background: `${day.color}25`, color: day.color,
                            fontSize: "9px", padding: "2px 6px", borderRadius: "4px", fontWeight: "700",
                          }}>CURRENT</span>
                        )}
                      </div>
                      <div style={{ fontSize: "13px", color: activeDay === i ? "#e0e8f0" : "#667788", fontWeight: "600", marginTop: "2px" }}>
                        {day.title}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Day Detail */}
            <div>
              <div style={{
                background: "#0a1628",
                border: `1px solid ${selectedDay.color}30`,
                borderRadius: "16px",
                padding: "28px",
                marginBottom: "20px",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                  <span style={{ fontSize: "32px" }}>{selectedDay.icon}</span>
                  <div>
                    <div style={{ fontSize: "12px", color: selectedDay.color, letterSpacing: "2px", fontWeight: "700" }}>
                      {selectedDay.day.toUpperCase()}
                    </div>
                    <h2 style={{ margin: "4px 0 0", fontSize: "22px", color: "#e0e8f0" }}>{selectedDay.title}</h2>
                  </div>
                </div>
                <p style={{ color: "#778899", fontSize: "14px", margin: "0 0 24px" }}>{selectedDay.subtitle}</p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                  {/* Checklist */}
                  <div>
                    <div style={{ fontSize: "11px", color: "#445566", letterSpacing: "2px", marginBottom: "12px", textTransform: "uppercase" }}>
                      What We Build
                    </div>
                    {selectedDay.topics.map((topic, i) => (
                      <div key={i} style={{
                        display: "flex", alignItems: "flex-start", gap: "10px",
                        padding: "8px 0",
                        borderBottom: "1px solid #0d1e30",
                      }}>
                        <span style={{ color: topic.done ? "#00ff88" : "#334455", fontSize: "14px", flexShrink: 0 }}>
                          {topic.done ? "✓" : "○"}
                        </span>
                        <span style={{ fontSize: "13px", color: topic.done ? "#cde0f0" : "#556677" }}>
                          {topic.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Files */}
                  <div>
                    <div style={{ fontSize: "11px", color: "#445566", letterSpacing: "2px", marginBottom: "12px", textTransform: "uppercase" }}>
                      Files Created
                    </div>
                    {selectedDay.files.map((file, i) => (
                      <div key={i} style={{
                        display: "flex", alignItems: "center", gap: "8px",
                        padding: "6px 10px",
                        background: "#060e1a",
                        borderRadius: "6px",
                        marginBottom: "4px",
                      }}>
                        <span style={{ color: "#334455", fontSize: "12px" }}>📄</span>
                        <span style={{ fontSize: "11px", color: "#667788", fontFamily: "monospace" }}>{file}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Architecture Overview (Day 1-2 only) */}
              {activeDay === 0 && (
                <div style={{ background: "#0a1628", border: "1px solid #1a2a3a", borderRadius: "16px", padding: "24px" }}>
                  <div style={{ fontSize: "11px", color: "#445566", letterSpacing: "2px", marginBottom: "16px", textTransform: "uppercase" }}>
                    System Architecture
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
                    {[
                      { db: "PostgreSQL", role: "Users · API Keys · Billing", color: "#0088ff", emoji: "🐘" },
                      { db: "MongoDB", role: "API Request Logs", color: "#00cc66", emoji: "🍃" },
                      { db: "Redis", role: "Rate Limiting · Cache", color: "#ff4444", emoji: "⚡" },
                    ].map(item => (
                      <div key={item.db} style={{
                        background: "#060e1a",
                        border: `1px solid ${item.color}30`,
                        borderRadius: "10px",
                        padding: "16px",
                        textAlign: "center",
                      }}>
                        <div style={{ fontSize: "24px", marginBottom: "8px" }}>{item.emoji}</div>
                        <div style={{ fontSize: "13px", color: item.color, fontWeight: "700" }}>{item.db}</div>
                        <div style={{ fontSize: "11px", color: "#445566", marginTop: "4px" }}>{item.role}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SETUP TAB */}
        {activeTab === "setup" && (
          <div style={{ maxWidth: "720px" }}>
            <h2 style={{ color: "#e0e8f0", fontSize: "20px", marginTop: 0 }}>🚀 Getting Started</h2>
            <p style={{ color: "#667788", fontSize: "14px", lineHeight: "1.7" }}>
              Follow these commands in order. Each one is explained. Run them in your terminal.
            </p>

            <div style={{ marginTop: "24px" }}>
              {setupSteps.map((step, i) => (
                <div key={i} style={{
                  display: "flex", gap: "16px", alignItems: "flex-start",
                  marginBottom: "12px",
                }}>
                  <div style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    background: "#0d2040", border: "1px solid #00ff8840",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#00ff88", fontSize: "12px", fontWeight: "700",
                    flexShrink: 0, marginTop: "4px",
                  }}>{i + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "11px", color: "#556677", marginBottom: "6px" }}>{step.desc}</div>
                    <div style={{
                      background: "#060e1a",
                      border: "1px solid #1a2a3a",
                      borderRadius: "8px",
                      padding: "12px 16px",
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                    }}>
                      <code style={{ fontSize: "12px", color: "#00ff88", fontFamily: "monospace" }}>
                        {step.cmd}
                      </code>
                      <button onClick={() => copyToClipboard(step.cmd, i)} style={{
                        background: copiedCmd === i ? "#00ff8820" : "transparent",
                        border: "1px solid #1a2a3a",
                        borderRadius: "4px",
                        color: copiedCmd === i ? "#00ff88" : "#445566",
                        padding: "4px 10px",
                        cursor: "pointer",
                        fontSize: "11px",
                        fontFamily: "inherit",
                        flexShrink: 0,
                        marginLeft: "12px",
                      }}>
                        {copiedCmd === i ? "✓ Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{
              background: "#0d200d", border: "1px solid #00ff8830",
              borderRadius: "12px", padding: "20px", marginTop: "24px",
            }}>
              <div style={{ color: "#00ff88", fontWeight: "700", marginBottom: "8px" }}>✅ Success Indicators</div>
              {[
                "Terminal shows: ✅ PostgreSQL tables ready",
                "Terminal shows: ✅ MongoDB connected",
                "Terminal shows: ✅ Redis connected",
                "http://localhost:8000/health returns {\"status\": \"healthy\"}",
                "http://localhost:8000/docs shows Swagger UI with all endpoints",
              ].map((item, i) => (
                <div key={i} style={{ fontSize: "13px", color: "#668866", padding: "4px 0" }}>• {item}</div>
              ))}
            </div>
          </div>
        )}

        {/* POSTMAN TEST TAB */}
        {activeTab === "postman" && (
          <div style={{ maxWidth: "800px" }}>
            <h2 style={{ color: "#e0e8f0", fontSize: "20px", marginTop: 0 }}>🧪 Postman Testing Guide</h2>
            <p style={{ color: "#667788", fontSize: "14px", lineHeight: "1.7" }}>
              Test every endpoint in order. Each test builds on the previous one.
            </p>

            {postmanTests.map((test, i) => (
              <div key={i} style={{
                background: "#0a1628",
                border: "1px solid #1a2a3a",
                borderRadius: "12px",
                padding: "20px",
                marginBottom: "16px",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                  <div style={{
                    background: "#0d2040", border: "1px solid #00ff8840",
                    borderRadius: "6px", width: "28px", height: "28px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#00ff88", fontSize: "12px", fontWeight: "700",
                  }}>{test.step}</div>
                  <span style={{
                    background: `${methodColors[test.method] || "#667788"}20`,
                    color: methodColors[test.method] || "#667788",
                    fontSize: "11px", fontWeight: "700", padding: "3px 8px",
                    borderRadius: "4px",
                  }}>{test.method}</span>
                  <span style={{ fontSize: "15px", color: "#e0e8f0", fontWeight: "600" }}>{test.name}</span>
                </div>

                <div style={{
                  background: "#060e1a", borderRadius: "8px", padding: "10px 14px",
                  marginBottom: "10px", fontFamily: "monospace", fontSize: "12px", color: "#aaccee",
                }}>
                  {test.url}
                </div>

                {test.headers && (
                  <div style={{ marginBottom: "8px" }}>
                    <div style={{ fontSize: "11px", color: "#445566", marginBottom: "4px" }}>HEADERS</div>
                    <div style={{
                      background: "#060e1a", borderRadius: "8px", padding: "10px 14px",
                      fontFamily: "monospace", fontSize: "12px", color: "#ffaa44",
                    }}>
                      {test.headers}
                    </div>
                  </div>
                )}

                {test.body && (
                  <div style={{ marginBottom: "10px" }}>
                    <div style={{ fontSize: "11px", color: "#445566", marginBottom: "4px" }}>BODY (JSON)</div>
                    <pre style={{
                      background: "#060e1a", borderRadius: "8px", padding: "12px 14px",
                      fontFamily: "monospace", fontSize: "12px", color: "#88ccff",
                      margin: 0, overflowX: "auto",
                    }}>{test.body}</pre>
                  </div>
                )}

                <div style={{
                  background: "#0d200d", borderRadius: "8px", padding: "10px 14px",
                  fontSize: "12px", color: "#66aa66",
                }}>
                  ✓ Expected: {test.expected}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CONCEPTS TAB */}
        {activeTab === "concepts" && (
          <div>
            <h2 style={{ color: "#e0e8f0", fontSize: "20px", marginTop: 0 }}>🎓 Key Concepts (Interview Ready)</h2>
            <p style={{ color: "#667788", fontSize: "14px", lineHeight: "1.7" }}>
              Understand the "why" behind every design decision. These come up in system design interviews.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "20px", marginTop: "20px" }}>
              <div>
                {concepts.map((c, i) => (
                  <button key={i} onClick={() => setActiveConcept(i)} style={{
                    width: "100%", textAlign: "left",
                    background: activeConcept === i ? "#0d2040" : "transparent",
                    border: activeConcept === i ? "1px solid #00ff8840" : "1px solid transparent",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    cursor: "pointer",
                    marginBottom: "4px",
                    display: "flex", alignItems: "center", gap: "10px",
                  }}>
                    <span style={{ fontSize: "18px" }}>{c.icon}</span>
                    <span style={{ fontSize: "13px", color: activeConcept === i ? "#e0e8f0" : "#556677", fontFamily: "inherit" }}>
                      {c.title}
                    </span>
                  </button>
                ))}
              </div>

              <div style={{ background: "#0a1628", border: "1px solid #1a2a3a", borderRadius: "16px", padding: "28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
                  <span style={{ fontSize: "32px" }}>{concepts[activeConcept].icon}</span>
                  <h3 style={{ margin: 0, color: "#e0e8f0", fontSize: "20px" }}>{concepts[activeConcept].title}</h3>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <div style={{ fontSize: "11px", color: "#00ff88", letterSpacing: "2px", marginBottom: "8px", textTransform: "uppercase" }}>
                    Simple Explanation
                  </div>
                  <p style={{ color: "#cde0f0", fontSize: "15px", lineHeight: "1.7", margin: 0,
                    background: "#060e1a", borderRadius: "8px", padding: "14px 16px",
                    borderLeft: "3px solid #00ff88" }}>
                    {concepts[activeConcept].simple}
                  </p>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <div style={{ fontSize: "11px", color: "#0088ff", letterSpacing: "2px", marginBottom: "8px", textTransform: "uppercase" }}>
                    Technical Details
                  </div>
                  <p style={{ color: "#aaccee", fontSize: "14px", lineHeight: "1.7", margin: 0,
                    background: "#060e1a", borderRadius: "8px", padding: "14px 16px",
                    borderLeft: "3px solid #0088ff", fontFamily: "monospace" }}>
                    {concepts[activeConcept].technical}
                  </p>
                </div>

                <div>
                  <div style={{ fontSize: "11px", color: "#ffaa00", letterSpacing: "2px", marginBottom: "8px", textTransform: "uppercase" }}>
                    💡 Interview Talking Point
                  </div>
                  <p style={{ color: "#ccaa66", fontSize: "14px", lineHeight: "1.7", margin: 0,
                    background: "#1a1200", borderRadius: "8px", padding: "14px 16px",
                    borderLeft: "3px solid #ffaa00" }}>
                    {concepts[activeConcept].interview}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
