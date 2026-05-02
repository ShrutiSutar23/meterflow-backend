import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuthStore from "../store/authStore";

// Reusable components (Logo, FormField, ErrorAlert) ko waise hi rehne dena
// Main niche sirf LoginPage function de raha hoon jise aapko replace karna hai:

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  // DEBUG 1: Check if component loaded
  useEffect(() => {
    console.log("LoginPage Loaded! Auth Status:", useAuthStore.getState().isAuthenticated);
  }, []);

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!login) {
    console.error("Login function missing in store");
    alert("Auth store broken");
    return;
  }

  clearError?.();

  console.log("Submitting login:", email);

  try {
    const result = await login(email, password);

    console.log("Login result:", result);

    if (result?.success) {
      navigate("/dashboard");
    } else {
      alert(result?.error || "Login failed");
    }
  } catch (err) {
    console.error(err);
    alert("Backend error");
  }
};

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#04080f", padding: 20 }}>
      <div style={{ background: "#0a1628", border: "1px solid #1a2535", borderRadius: 18, padding: "44px 40px", width: "100%", maxWidth: 420 }}>
        <h2 style={{ color: "#00ff88", textAlign: "center" }}>MeterFlow Login</h2>
        
        {error && <div style={{ color: "#ff7777", marginBottom: 20 }}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 15 }}>
            <label style={{ color: "#556677", display: "block" }}>Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              style={{ width: "100%", padding: 10, background: "#060e1a", color: "white", border: "1px solid #1a2535" }}
              required 
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ color: "#556677", display: "block" }}>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              style={{ width: "100%", padding: 10, background: "#060e1a", color: "white", border: "1px solid #1a2535" }}
              required 
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: "100%",
              padding: "14px",
              background: isLoading ? "#1a2535" : "linear-gradient(135deg, #00ff88, #00aaff)",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}