// frontend/src/pages/Billing.jsx
/**
 * Billing Page
 * =============
 * Shows:
 *   - Current month usage vs limit (progress bar)
 *   - Estimated bill breakdown
 *   - Invoice history table
 *   - Bill simulator (how much would N requests cost?)
 *   - Pricing plans comparison
 */

import { useState, useEffect } from "react";
import { billingAPI } from "../services/api";
import useAuthStore from "../store/authStore";

function UsageBar({ used, limit, plan }) {
  const pct = Math.min((used / Math.max(limit, 1)) * 100, 100);
  const color = pct >= 100 ? "#ff4444" : pct >= 80 ? "#ffaa00" : "#00ff88";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
        <span style={{ fontSize: "13px", color: "#aaccee" }}>
          {used.toLocaleString()} / {limit.toLocaleString()} requests
        </span>
        <span style={{ fontSize: "13px", fontWeight: 600, color }}>{pct.toFixed(1)}%</span>
      </div>
      <div style={{ background: "#1a2a3a", borderRadius: "6px", height: "10px", overflow: "hidden" }}>
        <div style={{
          width: `${pct}%`, height: "100%", borderRadius: "6px",
          background: `linear-gradient(90deg, ${color}aa, ${color})`,
          transition: "width 0.6s ease",
        }} />
      </div>
      {pct >= 80 && (
        <div style={{ marginTop: "8px", fontSize: "12px",
          color: pct >= 100 ? "#ff6666" : "#ffbb44" }}>
          {pct >= 100
            ? "⚠️ Limit exceeded — new requests are blocked. Upgrade your plan."
            : `⚠️ ${(100 - pct).toFixed(1)}% remaining this month.`}
        </div>
      )}
    </div>
  );
}

function BillRow({ label, value, highlight = false, indent = false }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between",
      padding: "10px 0",
      borderBottom: "1px solid #0d1e30",
      paddingLeft: indent ? "16px" : 0,
    }}>
      <span style={{ fontSize: "13px", color: indent ? "#556677" : "#aaccee" }}>{label}</span>
      <span style={{
        fontSize: highlight ? "18px" : "14px",
        fontWeight: highlight ? 700 : 500,
        color: highlight ? "#00ff88" : "#e0e8f0",
        fontFamily: "monospace",
      }}>{value}</span>
    </div>
  );
}

export default function BillingPage() {
  const { user } = useAuthStore();
  const [summary, setSummary] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [plans, setPlans] = useState([]);
  const [simRequests, setSimRequests] = useState(50000);
  const [simPlan, setSimPlan] = useState("starter");
  const [simResult, setSimResult] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, invRes, planRes] = await Promise.all([
          billingAPI.getSummary(),
          billingAPI.getInvoices(),
          billingAPI.getPlans(),
        ]);
        setSummary(sumRes.data);
        setInvoices(invRes.data.invoices || []);
        setPlans(planRes.data.plans || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleSimulate = async () => {
    setSimLoading(true);
    try {
      const res = await billingAPI.simulateBill(simRequests, simPlan);
      setSimResult(res.data);
    } catch (e) { console.error(e); }
    finally { setSimLoading(false); }
  };

  const b = summary?.billing || {};
  const u = summary?.user || {};

  const tabStyle = (t) => ({
    background: "none", border: "none",
    borderBottom: activeTab === t ? "2px solid #00ff88" : "2px solid transparent",
    color: activeTab === t ? "#00ff88" : "#556677",
    padding: "10px 20px", cursor: "pointer",
    fontSize: "13px", fontFamily: "monospace", fontWeight: activeTab === t ? 600 : 400,
  });

  if (loading) return (
    <div style={{ padding: "32px", color: "#445566", fontFamily: "monospace" }}>
      Loading billing data...
    </div>
  );

  return (
    <div style={{ padding: "32px", maxWidth: "960px", fontFamily: "monospace" }}>
      <h1 style={{ color: "#e0e8f0", fontSize: "22px", margin: "0 0 4px" }}>Billing</h1>
      <p style={{ color: "#445566", fontSize: "13px", margin: "0 0 24px" }}>
        {u.plan?.toUpperCase()} plan · {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
      </p>

      {/* Tabs */}
      <div style={{ borderBottom: "1px solid #1a2535", marginBottom: "24px", display: "flex" }}>
        {[["overview","Overview"],["invoices","Invoices"],["plans","Plans"],["simulate","Simulator"]].map(([t,l]) => (
          <button key={t} style={tabStyle(t)} onClick={() => setActiveTab(t)}>{l}</button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {activeTab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          {/* Usage card */}
          <div style={{ background: "#0a1628", border: "1px solid #1a2a3a", borderRadius: "12px", padding: "24px" }}>
            <div style={{ fontSize: "11px", color: "#445566", letterSpacing: "2px", marginBottom: "16px" }}>
              MONTHLY USAGE
            </div>
            <UsageBar
              used={b.total_requests || 0}
              limit={u.monthly_limit || 10000}
              plan={u.plan}
            />
          </div>

          {/* Bill breakdown */}
          <div style={{ background: "#0a1628", border: "1px solid #1a2a3a", borderRadius: "12px", padding: "24px" }}>
            <div style={{ fontSize: "11px", color: "#445566", letterSpacing: "2px", marginBottom: "16px" }}>
              ESTIMATED BILL
            </div>
            <BillRow label="Plan" value={u.plan?.toUpperCase() || "FREE"} />
            <BillRow label="Base cost" value={`$${(b.base_cost_usd || 0).toFixed(2)}`} indent />
            <BillRow label={`Included requests`} value={(b.included_requests || 0).toLocaleString()} indent />
            {(b.billable_requests || 0) > 0 && (
              <BillRow label={`Overage (${(b.billable_requests||0).toLocaleString()} req)`}
                value={`+$${(b.overage_cost_usd||0).toFixed(2)}`} indent />
            )}
            <BillRow label="Total due" value={`$${(b.total_cost_usd || 0).toFixed(2)}`} highlight />
          </div>
        </div>
      )}

      {/* ── INVOICES ── */}
      {activeTab === "invoices" && (
        <div style={{ background: "#0a1628", border: "1px solid #1a2a3a", borderRadius: "12px", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#060e1a" }}>
                {["Period","Requests","Amount","Status"].map(h => (
                  <th key={h} style={{ padding: "12px 20px", textAlign: "left",
                    color: "#445566", fontSize: "11px", letterSpacing: "1px",
                    fontWeight: 500, textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: "32px 20px", textAlign: "center", color: "#334455" }}>
                    No invoices yet. Your first invoice generates on the 1st of next month.
                  </td>
                </tr>
              ) : invoices.map((inv, i) => (
                <tr key={i} style={{ borderTop: "1px solid #0d1e30" }}>
                  <td style={{ padding: "14px 20px", color: "#aaccee" }}>{inv.billing_month}</td>
                  <td style={{ padding: "14px 20px", color: "#e0e8f0", fontFamily: "monospace" }}>
                    {(inv.total_requests || 0).toLocaleString()}
                  </td>
                  <td style={{ padding: "14px 20px", color: "#e0e8f0", fontFamily: "monospace" }}>
                    ${(inv.total_cost_usd || 0).toFixed(2)}
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <span style={{
                      fontSize: "11px", fontWeight: 700, padding: "3px 8px", borderRadius: "4px",
                      background: inv.status === "paid" ? "#00ff8820" : inv.status === "failed" ? "#ff444420" : "#ffaa0020",
                      color: inv.status === "paid" ? "#00ff88" : inv.status === "failed" ? "#ff4444" : "#ffaa00",
                    }}>{(inv.status || "pending").toUpperCase()}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── PLANS ── */}
      {activeTab === "plans" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px" }}>
          {plans.map((plan, i) => {
            const isCurrent = plan.name === u.plan;
            return (
              <div key={i} style={{
                background: isCurrent ? "#0d2040" : "#0a1628",
                border: `1px solid ${isCurrent ? "#00ff8840" : "#1a2a3a"}`,
                borderRadius: "12px", padding: "20px",
              }}>
                {isCurrent && (
                  <div style={{ fontSize: "10px", color: "#00ff88", fontWeight: 700,
                    letterSpacing: "1px", marginBottom: "8px" }}>CURRENT PLAN</div>
                )}
                <div style={{ fontSize: "15px", fontWeight: 700, color: "#e0e8f0",
                  textTransform: "capitalize", marginBottom: "4px" }}>{plan.name}</div>
                <div style={{ fontSize: "22px", fontWeight: 700, color: "#00ff88",
                  marginBottom: "4px", fontFamily: "monospace" }}>
                  ${plan.monthly_base_usd}<span style={{ fontSize: "12px", color: "#445566" }}>/mo</span>
                </div>
                <div style={{ fontSize: "11px", color: "#445566", marginBottom: "12px" }}>
                  +${plan.overage_per_1000_usd}/1k over limit
                </div>
                {(plan.features || []).map((f, j) => (
                  <div key={j} style={{ fontSize: "12px", color: "#667788",
                    padding: "3px 0", display: "flex", gap: "6px", alignItems: "center" }}>
                    <span style={{ color: "#00ff8866" }}>✓</span>{f}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* ── SIMULATOR ── */}
      {activeTab === "simulate" && (
        <div style={{ maxWidth: "480px" }}>
          <p style={{ color: "#667788", fontSize: "13px", marginTop: 0, lineHeight: "1.7" }}>
            Enter a request count and plan to see what your bill would be.
          </p>
          <div style={{ background: "#0a1628", border: "1px solid #1a2a3a", borderRadius: "12px", padding: "24px" }}>
            <div style={{ marginBottom: "16px" }}>
              <label style={{ fontSize: "11px", color: "#445566", letterSpacing: "1px",
                display: "block", marginBottom: "6px" }}>MONTHLY REQUESTS</label>
              <input type="number" value={simRequests}
                onChange={e => setSimRequests(Number(e.target.value))}
                style={{ width: "100%", background: "#060e1a", border: "1px solid #1a2a3a",
                  borderRadius: "8px", padding: "10px 12px", color: "#e0e8f0",
                  fontSize: "14px", fontFamily: "monospace", outline: "none",
                  boxSizing: "border-box" }} />
            </div>
            <div style={{ marginBottom: "20px" }}>
              <label style={{ fontSize: "11px", color: "#445566", letterSpacing: "1px",
                display: "block", marginBottom: "6px" }}>PLAN</label>
              <select value={simPlan} onChange={e => setSimPlan(e.target.value)}
                style={{ width: "100%", background: "#060e1a", border: "1px solid #1a2a3a",
                  borderRadius: "8px", padding: "10px 12px", color: "#e0e8f0",
                  fontSize: "13px", fontFamily: "monospace", outline: "none" }}>
                <option value="free">Free</option>
                <option value="starter">Starter</option>
                <option value="pro">Pro</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
            <button onClick={handleSimulate} disabled={simLoading} style={{
              width: "100%", background: "linear-gradient(135deg,#00ff88,#00aaff)",
              border: "none", borderRadius: "8px", padding: "12px",
              color: "#000", fontWeight: 700, fontSize: "13px",
              cursor: "pointer", fontFamily: "monospace",
            }}>
              {simLoading ? "Calculating..." : "Calculate Bill →"}
            </button>

            {simResult && (
              <div style={{ marginTop: "20px" }}>
                <div style={{ height: "1px", background: "#1a2a3a", margin: "16px 0" }} />
                <BillRow label="Plan" value={simResult.plan?.toUpperCase()} />
                <BillRow label="Total requests" value={simResult.total_requests?.toLocaleString()} />
                <BillRow label="Included" value={simResult.included_requests?.toLocaleString()} indent />
                <BillRow label="Overage" value={simResult.billable_requests?.toLocaleString()} indent />
                <BillRow label="Base cost" value={`$${simResult.base_cost_usd?.toFixed(2)}`} indent />
                <BillRow label="Overage cost" value={`$${simResult.overage_cost_usd?.toFixed(2)}`} indent />
                <BillRow label="Total" value={`$${simResult.total_cost_usd?.toFixed(2)}`} highlight />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
