import { useState } from "react";

export function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email, password); // Logic App.jsx se aayega
  };

  return (
    <div style={{ padding: "40px", color: "white", background: "#1a1a1a", minHeight: "100vh" }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ display: "block", margin: "10px 0", padding: "8px", color: "black", width: "250px" }}
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: "block", margin: "10px 0", padding: "8px", color: "black", width: "250px" }}
        />
        <button type="submit" style={{ cursor: "pointer", padding: "10px 20px" }}>
          Login Now
        </button>
      </form>
    </div>
  );
}