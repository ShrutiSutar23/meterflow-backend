import React, { useState, useEffect } from 'react';

// --- STYLES (Single File Solution) ---
const theme = {
  primary: '#6366f1',
  dark: '#1e293b',
  light: '#f8fafc',
  success: '#22c55e'
};

const styles = {
  app: { fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: theme.light, minHeight: '100vh', color: theme.dark },
  card: { background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', maxWidth: '450px', margin: '100px auto' },
  input: { width: '100%', padding: '12px', margin: '10px 0', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '12px', backgroundColor: theme.primary, color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  nav: { backgroundColor: theme.dark, color: 'white', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  usageCard: { borderLeft: `5px solid ${theme.primary}`, padding: '1rem', backgroundColor: '#eef2ff', marginTop: '1rem' }
};

export default function App() {
  const [user, setUser] = useState(null); // Backend User State
  const [apiKey, setApiKey] = useState(''); // Usage-based Key
  const [usageData, setUsageData] = useState(0); // Real-time Metering

  // LOGIN HANDLER (Backend Ref: /login)
  const handleLogin = (e) => {
    e.preventDefault();
    console.log("System Check: Logging in user...");
    setUser({ id: 'dev_123', name: 'DevOps Admin', plan: 'Pro' });
  };

  // API KEY GENERATOR (Backend Ref: /generate-key)
  const generateNewKey = () => {
    const key = `mtf_live_${Math.random().toString(36).substring(7)}`;
    setApiKey(key);
  };

  // REAL-TIME USAGE SIMULATOR (Backend Ref: /usage-monitor)
  useEffect(() => {
    let interval;
    if (user) {
      interval = setInterval(() => {
        setUsageData(prev => prev + Math.floor(Math.random() * 10));
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [user]);

  // --- LOGIN VIEW ---
  if (!user) {
    return (
      <div style={styles.app}>
        <div style={styles.card}>
          <h2 style={{textAlign: 'center', color: theme.primary}}>⚡ MeterFlow Login</h2>
          <p style={{textAlign: 'center', fontSize: '0.9rem', color: '#64748b'}}>Usage-Based Billing Platform</p>
          <form onSubmit={handleLogin}>
            <input style={styles.input} type="email" placeholder="Admin Email" required />
            <input style={styles.input} type="password" placeholder="Password" required />
            <button style={styles.btn} type="submit">Access Dashboard</button>
          </form>
        </div>
      </div>
    );
  }

  // --- DASHBOARD VIEW ---
  return (
    <div style={styles.app}>
      <nav style={styles.nav}>
        <h3 style={{margin: 0}}>MeterFlow Portal</h3>
        <button onClick={() => setUser(null)} style={{backgroundColor: 'transparent', color: 'white', border: '1px solid white', padding: '5px 10px', cursor: 'pointer'}}>Logout</button>
      </nav>

      <div style={{padding: '2rem', maxWidth: '1000px', margin: '0 auto'}}>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
          
          {/* User Profile Section */}
          <div style={{...styles.card, margin: 0, maxWidth: '100%'}}>
            <h3>User Profile</h3>
            <p><strong>ID:</strong> {user.id}</p>
            <p><strong>Status:</strong> <span style={{color: theme.success}}>Active</span></p>
            <p><strong>Plan:</strong> {user.plan}</p>
          </div>

          {/* API Key Section */}
          <div style={{...styles.card, margin: 0, maxWidth: '100%'}}>
            <h3>API Access</h3>
            <div style={{backgroundColor: '#f1f5f9', padding: '10px', borderRadius: '4px', wordBreak: 'break-all'}}>
              <code>{apiKey || 'No Key Generated'}</code>
            </div>
            <button onClick={generateNewKey} style={{...styles.btn, marginTop: '1rem'}}>Generate Key</button>
          </div>
        </div>

        {/* Usage Metering Section */}
        <div style={{...styles.card, margin: '20px 0', maxWidth: '100%'}}>
          <h3>Real-time Usage Metering</h3>
          <div style={styles.usageCard}>
            <h1 style={{margin: 0, color: theme.primary}}>{usageData} <span style={{fontSize: '1rem', color: '#64748b'}}>Units Consumed</span></h1>
            <p style={{fontSize: '0.8rem', marginTop: '5px'}}>Billing Tier: <strong>$0.002 per request</strong></p>
          </div>
        </div>

      </div>
    </div>
  );
}