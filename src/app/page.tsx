"use client";

import { useState } from "react";
import styles from "./page.module.css";

interface AnalysisResult {
  overallScore: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  keyThemes: string[];
  suggestions: string[];
}

function getSentimentColor(score: number) {
  if (score >= 65) return { stroke: "#22c55e", text: "#4ade80", label: "Positive", bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.3)" };
  if (score >= 40) return { stroke: "#f59e0b", text: "#fbbf24", label: "Mixed", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.3)" };
  return { stroke: "#f43f5e", text: "#fb7185", label: "Negative", bg: "rgba(244,63,94,0.1)", border: "rgba(244,63,94,0.3)" };
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [commentCount, setCommentCount] = useState(0);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl: url }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResult(data.analysis);
      setCommentCount(data.commentCount);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sentiment = result ? getSentimentColor(result.overallScore) : null;

  return (
    <div className={styles.page}>
      <main className={styles.main}>

        {/* ─── HERO ─── */}
        <section className={styles.hero}>
          <div className={styles.logoRow}>
            <div className={styles.logoIcon}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M2.5 12C2.5 7.305 2.5 4.957 3.979 3.479C5.457 2 7.805 2 12.5 2C17.195 2 19.543 2 21.021 3.479C22.5 4.957 22.5 7.305 22.5 12C22.5 16.695 22.5 19.043 21.021 20.521C19.543 22 17.195 22 12.5 22C7.805 22 5.457 22 3.979 20.521C2.5 19.043 2.5 16.695 2.5 12Z"
                  fill="rgba(255,255,255,0.15)"
                />
                <path d="M15.5 12L10.5 9V15L15.5 12Z" fill="white" />
              </svg>
            </div>
          </div>

          <div className={styles.badge}>
            Powered by Gemini AI
          </div>

          <h1 className={styles.heroTitle}>YouTube Vision</h1>
          <p className={styles.heroSubtitle}>
            Paste any YouTube URL to instantly analyze viewer sentiment, discover key themes, and unlock AI-generated content ideas.
          </p>
        </section>

        {/* ─── FORM ─── */}
        <div className={styles.formWrapper}>
          <form onSubmit={handleAnalyze} id="analyze-form">
            <div className={styles.inputShell}>
              <div className={styles.inputGlow} aria-hidden="true" />
              <div className={styles.inputContainer}>
                {/* YouTube icon */}
                <svg className={styles.urlIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>

                <input
                  id="youtube-url-input"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className={styles.urlInput}
                  required
                  autoComplete="off"
                />

                <button
                  id="analyze-button"
                  type="submit"
                  form="analyze-form"
                  disabled={loading}
                  className={styles.analyzeBtn}
                >
                  {loading ? (
                    <>
                      <span className={styles.spinner} />
                      Analyzing
                    </>
                  ) : (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <path d="M21 21l-4.35-4.35" />
                      </svg>
                      Analyze
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          <p className={styles.hintText}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            Analyzes up to 100 of the latest comments using Gemini 2.5 Flash
          </p>
        </div>

        {/* ─── ERROR ─── */}
        {error && (
          <div className={styles.errorBox} role="alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </div>
        )}

        {/* ─── LOADING ─── */}
        {loading && (
          <div className={styles.loadingOverlay}>
            <div className={styles.loadingRing} />
            <p className={styles.loadingText}>Fetching &amp; analyzing comments…</p>
            <p className={styles.loadingSubtext}>This may take a few seconds</p>
          </div>
        )}

        {/* ─── RESULTS ─── */}
        {result && !loading && (
          <div className={styles.results}>
            {/* Heading */}
            <div className={styles.resultsDivider}>
              <h2>Analysis Results</h2>
              <div className={styles.dividerLine} />
              <span className={styles.commentBadge}>{commentCount} comments</span>
            </div>

            {/* Metrics Row: Score + Breakdown */}
            <div className={styles.metricsRow}>

              {/* Score Ring */}
              <div className={styles.scoreCard}>
                <span className={styles.cardLabel}>Sentiment Score</span>
                <div className={styles.ringWrapper}>
                  <svg className={styles.ring} viewBox="0 0 36 36">
                    <circle
                      className={styles.ringBg}
                      cx="18" cy="18" r="15.915"
                    />
                    <circle
                      className={styles.ringFill}
                      cx="18" cy="18" r="15.915"
                      stroke={sentiment?.stroke}
                      strokeDasharray={`${result.overallScore} 100`}
                    />
                  </svg>
                  <div className={styles.ringScore}>
                    <span className={styles.scoreNum} style={{ color: sentiment?.text }}>
                      {result.overallScore}
                    </span>
                    <span className={styles.scoreLabel}>/ 100</span>
                  </div>
                </div>
                <span
                  className={styles.sentimentLabel}
                  style={{ color: sentiment?.text, background: sentiment?.bg, border: `1px solid ${sentiment?.border}` }}
                >
                  {sentiment?.label}
                </span>
              </div>

              {/* Breakdown Bars */}
              <div className={styles.breakdownCard}>
                <div className={styles.cardShine} />
                <div className={styles.cardHeader}>
                  <div className={styles.cardHeaderIcon} style={{ background: "rgba(124,58,237,0.15)" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="20" x2="18" y2="10" />
                      <line x1="12" y1="20" x2="12" y2="4" />
                      <line x1="6" y1="20" x2="6" y2="14" />
                    </svg>
                  </div>
                  <span className={styles.cardTitle}>Sentiment Breakdown</span>
                </div>

                <div className={styles.barsContainer}>
                  {/* Positive */}
                  <div className={styles.barItem}>
                    <div className={styles.barMeta}>
                      <span className={styles.barLabel}>
                        <span className={styles.barDot} style={{ background: "#22c55e", boxShadow: "0 0 6px rgba(34,197,94,0.5)" }} />
                        <span style={{ color: "#4ade80" }}>Positive</span>
                      </span>
                      <span className={styles.barPct}>{result.sentimentBreakdown.positive}%</span>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{
                          width: `${result.sentimentBreakdown.positive}%`,
                          background: "linear-gradient(90deg, #16a34a, #22c55e)",
                          boxShadow: "0 0 12px rgba(34,197,94,0.35)",
                        }}
                      />
                    </div>
                  </div>

                  {/* Neutral */}
                  <div className={styles.barItem}>
                    <div className={styles.barMeta}>
                      <span className={styles.barLabel}>
                        <span className={styles.barDot} style={{ background: "#94a3b8", boxShadow: "0 0 6px rgba(148,163,184,0.4)" }} />
                        <span style={{ color: "#94a3b8" }}>Neutral</span>
                      </span>
                      <span className={styles.barPct}>{result.sentimentBreakdown.neutral}%</span>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{
                          width: `${result.sentimentBreakdown.neutral}%`,
                          background: "linear-gradient(90deg, #64748b, #94a3b8)",
                        }}
                      />
                    </div>
                  </div>

                  {/* Negative */}
                  <div className={styles.barItem}>
                    <div className={styles.barMeta}>
                      <span className={styles.barLabel}>
                        <span className={styles.barDot} style={{ background: "#f43f5e", boxShadow: "0 0 6px rgba(244,63,94,0.5)" }} />
                        <span style={{ color: "#fb7185" }}>Negative</span>
                      </span>
                      <span className={styles.barPct}>{result.sentimentBreakdown.negative}%</span>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{
                          width: `${result.sentimentBreakdown.negative}%`,
                          background: "linear-gradient(90deg, #be123c, #f43f5e)",
                          boxShadow: "0 0 12px rgba(244,63,94,0.35)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom: Themes + Suggestions */}
            <div className={styles.bottomRow}>

              {/* Key Themes */}
              <div className={styles.themesCard}>
                <div className={styles.cardShine} />
                <div className={styles.cardHeader}>
                  <div className={styles.cardHeaderIcon} style={{ background: "rgba(6,182,212,0.12)" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                    </svg>
                  </div>
                  <span className={styles.cardTitle}>Key Themes</span>
                </div>
                <div className={styles.tagsGrid}>
                  {result.keyThemes.map((theme, idx) => (
                    <span key={idx} className={styles.tag}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {theme}
                    </span>
                  ))}
                </div>
              </div>

              {/* AI Suggestions */}
              <div className={styles.suggestionsCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardHeaderIcon} style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(236,72,153,0.1))", border: "1px solid rgba(124,58,237,0.2)" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                    </svg>
                  </div>
                  <span className={styles.cardTitle}>AI Content Ideas</span>
                </div>
                <ul className={styles.suggestionsList}>
                  {result.suggestions.map((suggestion, idx) => (
                    <li key={idx} className={styles.suggestionItem}>
                      <span className={styles.suggestionBullet}>{idx + 1}</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}
