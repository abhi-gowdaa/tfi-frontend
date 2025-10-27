import React, { useState } from "react";
import "./App.css";

// Simple React frontend for TransFi RAG API using provided CSS design
const BASE_URL = process.env.REACT_APP_API_URL || "https://tfi-clmn.onrender.com";

export default function App() {
  const [question, setQuestion] = useState("");
  const [urlsText, setUrlsText] = useState("");
  const [callbackUrl, setCallbackUrl] = useState("");
  const [k, setK] = useState(5);
  const [answer, setAnswer] = useState(null);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ingestResp, setIngestResp] = useState(null);
  const [mode, setMode] = useState("query");

  const callApi = async (path, body) => {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  };

  const handleQuery = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAnswer(null);
    try {
      const data = await callApi("/api/query", { question, k });
      setAnswer(data.answer);
      setSources(data.sources || []);
    } catch (err) {
      setAnswer(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleIngest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setIngestResp(null);
    try {
      const urls = urlsText.split("\n").filter(Boolean);
      const data = await callApi("/api/ingest", { urls, callback_url: callbackUrl });
      setIngestResp(data);
    } catch (err) {
      setIngestResp({ error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>TransFi RAG Interface</h1>
        <p>Interact with your backend via Query or Ingest modes</p>
      </header>

      <div className="grid">
        <div className="card">
          <div className="card-header">
            <h2>Mode</h2>
          </div>
          <div className="card-body">
            <button className="btn" onClick={() => setMode("query")} disabled={mode === "query"}>Query</button>
            <button className="btn" onClick={() => setMode("ingest")} disabled={mode === "ingest"}>Ingest</button>
          </div>
        </div>

        {mode === "query" && (
          <div className="card">
            <div className="card-header">
              <h2>Ask a Question</h2>
            </div>
            <form onSubmit={handleQuery} className="card-body">
              <textarea
                className="textarea"
                rows={4}
                placeholder="Type your question here..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <input
                type="number"
                className="input"
                min={1}
                value={k}
                onChange={(e) => setK(Number(e.target.value))}
              />
              <button className="btn" disabled={loading}>{loading ? "Loading..." : "Submit"}</button>
            </form>
          </div>
        )}

        {mode === "ingest" && (
          <div className="card">
            <div className="card-header">
              <h2>Ingest URLs</h2>
            </div>
            <form onSubmit={handleIngest} className="card-body">
              <textarea
                className="textarea"
                rows={4}
                placeholder="Enter URLs (one per line)"
                value={urlsText}
                onChange={(e) => setUrlsText(e.target.value)}
              />
              <input
                className="input"
                placeholder="Callback URL (optional)"
                value={callbackUrl}
                onChange={(e) => setCallbackUrl(e.target.value)}
              />
              <button className="btn" disabled={loading}>{loading ? "Processing..." : "Start Ingestion"}</button>
            </form>
          </div>
        )}
      </div>

      {mode === "query" && answer && (
        <div className="answer-box">
          <h3>Answer</h3>
          <p>{answer}</p>
          <h3>Sources</h3>
          {sources.map((s, i) => (
            <p key={i} className="status-url">{typeof s === "string" ? s : JSON.stringify(s)}</p>
          ))}
        </div>
      )}

      {mode === "ingest" && ingestResp && (
        <div className="status-result">
          <div className="status-header">
            <span>Status</span>
          </div>
          <pre>{JSON.stringify(ingestResp, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
