// frontend/src/pages/Logs.jsx
/**
 * Request Logs Page
 * ==================
 * Paginated viewer for all API request logs.
 * Supports filtering by status code, endpoint text, and date range.
 * Click any row to see full log detail in a side panel.
 */

import { useState, useEffect, useCallback } from "react";
import { logsAPI } from "../services/api";

const METHOD_COLORS = {
  GET: "#00cc88", POST: "#0088ff",
  DELETE: "#ff4444", PATCH: "#ffaa00", PUT: "#aa44ff",
};
const STATUS_COLOR = (code) => {
  if (code >= 500) return "#ff4444";
  if (code >= 400) return "#ffaa00";
  return "#00ff88";
};

function FilterBar({ filters, setFilters, onSearch }) {
  return (
    <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
      <input placeholder="Filter by endpoint..." value={filters.endpoint}
        onChange={e => setFilters(f => ({ ...f, endpoint: e.target.value }))}
        style={{ flex: 1, minWidth: "160px", background: "#0a1628", border: "1px solid #1a2a3a",
          borderRadius: "8px", padding: "8px 12px", color: "#e0e8f0",
          fontSize: "12px", fontFamily: "monospace", outline: "none" }} />
      <select value={filters.status_code}
        onChange={e => setFilters(f => ({ ...f, status_code: e.target.value }))}
        style={{ background: "#0a1628", border: "1px solid #1a2a3a", borderRadius: "8px",
          padding: "8px 12px", color: "#e0e8f0", fontSize: "12px",
          fontFamily: "monospace", outline: "none" }}>
        <option value="">All status codes</option>
        <option value="200">200 OK</option>
        <option value="400">400 Bad Request</option>
        <option value="401">401 Unauthorized</option>
        <option value="404">404 Not Found</option>
        <option value="429">429 Rate Limited</option>
        <option value="500">500 Server Error</option>
      </select>
      <button onClick={onSearch} style={{
        background: "#0d2040", border: "1px solid #00aaff40",
        borderRadius: "8px", padding: "8px 16px",
        color: "#00aaff", fontSize: "12px", cursor: "pointer",
        fontFamily: "monospace",
      }}>Search</button>
    </div>
  );
}

function LogDetailPanel({ log, onClose }) {
  if (!log) return null;
  return (
    <div style={{
      position: "fixed", right: 0, top: 0, bottom: 0, width: "440px",
      background: "#0a1628", borderLeft: "1px solid #1a2a3a",
      overflowY: "auto", zIndex: 100, padding: "24px",
      fontFamily: "monospace",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
        <span style={{ fontSize: "14px", fontWeight: 600, color: "#e0e8f0" }}>Request Detail</span>
        <button onClick={onClose} style={{
          background: "none", border: "none", color: "#445566",
          fontSize: "18px", cursor: "pointer",
        }}>×</button>
      </div>

      {[
        ["Request ID", log.request_id],
        ["Endpoint", log.endpoint],
        ["Method", log.method],
        ["Status", log.status_code],
        ["Response Time", `${log.response_time_ms}ms`],
        ["IP Address", log.ip_address || "—"],
        ["Timestamp", log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"],
        ["API Key", log.api_key_id ? `${log.api_key_id.slice(0, 8)}...` : "JWT auth"],
      ].map(([label, value]) => (
        <div key={label} style={{
          display: "flex", flexDirection: "column",
          padding: "10px 0", borderBottom: "1px solid #0d1e30",
        }}>
          <span style={{ fontSize: "10px", color: "#445566", letterSpacing: "1px",
            textTransform: "uppercase", marginBottom: "4px" }}>{label}</span>
          <span style={{ fontSize: "13px", color: "#aaccee", wordBreak: "break-all" }}>
            {String(value)}
          </span>
        </div>
      ))}

      {log.error_message && (
        <div style={{ marginTop: "16px", background: "#1a0808", border: "1px solid #ff444430",
          borderRadius: "8px", padding: "12px" }}>
          <div style={{ fontSize: "11px", color: "#ff6666", marginBottom: "6px" }}>ERROR</div>
          <div style={{ fontSize: "12px", color: "#ff8888" }}>{log.error_message}</div>
        </div>
      )}
    </div>
  );
}

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [filters, setFilters] = useState({ endpoint: "", status_code: "" });

  const PAGE_SIZE = 50;

  const fetchLogs = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, page_size: PAGE_SIZE };
      if (filters.endpoint)    params.endpoint     = filters.endpoint;
      if (filters.status_code) params.status_code  = Number(filters.status_code);

      const res = await logsAPI.list(params);
      setLogs(res.data.logs || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.total_pages || 1);
      setPage(p);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchLogs(1); }, []);

  const handleRowClick = async (log) => {
    try {
      const res = await logsAPI.getDetail(log.request_id);
      setSelectedLog(res.data);
    } catch { setSelectedLog(log); }
  };

  return (
    <div style={{ padding: "32px", fontFamily: "monospace",
      marginRight: selectedLog ? "440px" : 0, transition: "margin 0.2s" }}>
      <div style={{ display: "flex", justifyContent: "space-between",
        alignItems: "flex-end", marginBottom: "20px" }}>
        <div>
          <h1 style={{ color: "#e0e8f0", fontSize: "22px", margin: "0 0 4px" }}>Request Logs</h1>
          <p style={{ color: "#445566", fontSize: "13px", margin: 0 }}>
            {total.toLocaleString()} total requests · page {page} of {totalPages}
          </p>
        </div>
        <button onClick={() => fetchLogs(page)} style={{
          background: "#0a1628", border: "1px solid #1a2a3a", borderRadius: "8px",
          padding: "8px 14px", color: "#667788", fontSize: "12px",
          cursor: "pointer", fontFamily: "monospace",
        }}>↻ Refresh</button>
      </div>

      <FilterBar filters={filters} setFilters={setFilters} onSearch={() => fetchLogs(1)} />

      {loading ? (
        <div style={{ color: "#445566", fontSize: "13px", padding: "20px 0" }}>Loading logs...</div>
      ) : (
        <>
          <div style={{ background: "#0a1628", border: "1px solid #1a2a3a",
            borderRadius: "12px", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
              <thead>
                <tr style={{ background: "#060e1a" }}>
                  {["Method","Endpoint","Status","Latency","Time"].map(h => (
                    <th key={h} style={{ padding: "10px 16px", textAlign: "left",
                      color: "#445566", fontSize: "10px", letterSpacing: "1px",
                      fontWeight: 500, textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr><td colSpan={5} style={{ padding: "32px 16px",
                    textAlign: "center", color: "#334455" }}>
                    No logs found. Make some API calls to see them here.
                  </td></tr>
                ) : logs.map((log, i) => (
                  <tr key={i}
                    onClick={() => handleRowClick(log)}
                    style={{
                      borderTop: "1px solid #0d1e30", cursor: "pointer",
                      background: selectedLog?.request_id === log.request_id
                        ? "#0d2040" : "transparent",
                    }}>
                    <td style={{ padding: "10px 16px" }}>
                      <span style={{
                        background: `${METHOD_COLORS[log.method] || "#667788"}20`,
                        color: METHOD_COLORS[log.method] || "#667788",
                        fontSize: "10px", fontWeight: 700,
                        padding: "2px 6px", borderRadius: "3px",
                      }}>{log.method}</span>
                    </td>
                    <td style={{ padding: "10px 16px", color: "#aaccee",
                      maxWidth: "280px", overflow: "hidden",
                      textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {log.endpoint}
                    </td>
                    <td style={{ padding: "10px 16px" }}>
                      <span style={{ color: STATUS_COLOR(log.status_code), fontWeight: 600 }}>
                        {log.status_code}
                      </span>
                    </td>
                    <td style={{ padding: "10px 16px", color: "#667788" }}>
                      {log.response_time_ms != null
                        ? `${log.response_time_ms}ms` : "—"}
                    </td>
                    <td style={{ padding: "10px 16px", color: "#445566" }}>
                      {log.timestamp
                        ? new Date(log.timestamp).toLocaleTimeString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", gap: "8px", marginTop: "16px",
              justifyContent: "center" }}>
              <button disabled={page <= 1} onClick={() => fetchLogs(page - 1)}
                style={{ background: "#0a1628", border: "1px solid #1a2a3a",
                  borderRadius: "6px", padding: "6px 14px", color: page <= 1 ? "#334455" : "#aaccee",
                  cursor: page <= 1 ? "default" : "pointer", fontFamily: "monospace", fontSize: "12px" }}>
                ← Prev
              </button>
              <span style={{ color: "#445566", fontSize: "12px",
                padding: "6px 12px", alignSelf: "center" }}>
                {page} / {totalPages}
              </span>
              <button disabled={page >= totalPages} onClick={() => fetchLogs(page + 1)}
                style={{ background: "#0a1628", border: "1px solid #1a2a3a",
                  borderRadius: "6px", padding: "6px 14px",
                  color: page >= totalPages ? "#334455" : "#aaccee",
                  cursor: page >= totalPages ? "default" : "pointer",
                  fontFamily: "monospace", fontSize: "12px" }}>
                Next →
              </button>
            </div>
          )}
        </>
      )}

      <LogDetailPanel log={selectedLog} onClose={() => setSelectedLog(null)} />
    </div>
  );
}
