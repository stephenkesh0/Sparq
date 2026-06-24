// src/components/MatchSuggestions.jsx
// AI-powered "You might like" recommendations panel
// Uses the Anthropic API to generate personalised match reasoning

import React, { useState, useEffect, useCallback } from 'react';
import { Toast } from './Shared';
import { ALL_BROWSE, INTERESTS_LIST } from '../data/appData';

// ── User profile used as context for AI suggestions ───────────────────────────
const MY_PROFILE = {
  name:      "You",
  age:       26,
  interests: ["Music", "Art", "Travel", "Tech", "Gaming"],
  bio:       "Looking for someone genuine to connect with.",
  location:  "Lagos, NG",
};

// ── Call Anthropic API to get match reasoning ─────────────────────────────────
async function getAIMatchReason(myProfile, match) {
  const prompt = `You are a dating app match assistant for Sparq. 
Given a user's profile and a potential match, write ONE short, warm, specific reason (max 20 words) why they would get along well. Focus on shared interests or complementary traits. Be friendly and natural — not generic.

My profile:
- Interests: ${myProfile.interests.join(", ")}
- Location: ${myProfile.location}
- Bio: ${myProfile.bio}

Match profile:
- Name: ${match.name}, Age: ${match.age}
- Location: ${match.location}
- Interests: ${match.interests.join(", ")}
- Bio: ${match.bio}
- Match score: ${match.match}%

Reply with ONLY the reason sentence. No quotes, no preamble.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  return data.content?.[0]?.text?.trim() || "You two seem like a great fit!";
}

// ── Generate a full AI suggestions narrative ──────────────────────────────────
async function getAISuggestionSummary(myProfile, matches) {
  const prompt = `You are a friendly match coach for Sparq, a dating app.

The user's profile:
- Interests: ${myProfile.interests.join(", ")}
- Location: ${myProfile.location}

Their top 3 matches today are:
${matches.map((m, i) => `${i+1}. ${m.name} (${m.age}, ${m.location}) — interests: ${m.interests.join(", ")} — match: ${m.match}%`).join("\n")}

Write a short, upbeat 2-sentence summary (max 40 words total) about why today is a great day for this user to connect. Be warm, specific, and encouraging. No generic phrases like "Based on your profile".`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  return data.content?.[0]?.text?.trim() || "Great matches are waiting for you today!";
}

// ── Skeleton loader ───────────────────────────────────────────────────────────
const Skeleton = ({ width = "100%", height = 14, radius = 6, style = {} }) => (
  <div style={{ width, height, borderRadius:radius, background:"linear-gradient(90deg,rgba(255,255,255,.06) 25%,rgba(255,255,255,.1) 50%,rgba(255,255,255,.06) 75%)", backgroundSize:"200% 100%", animation:"skeletonShimmer 1.4s infinite", ...style }} />
);

// ── Match reason badge ────────────────────────────────────────────────────────
const AIReason = ({ matchId, myProfile, match }) => {
  const [reason,  setReason]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    getAIMatchReason(myProfile, match)
      .then(r => { if (!cancelled) { setReason(r); setLoading(false); } })
      .catch(() => { if (!cancelled) { setError(true); setLoading(false); } });
    return () => { cancelled = true; };
  }, [matchId]);

  if (loading) return <Skeleton width="90%" height={12} style={{ marginTop:6 }} />;
  if (error)   return null;

  return (
    <div style={{ display:"flex", alignItems:"flex-start", gap:6, marginTop:8, background:"rgba(232,255,71,.07)", border:"1px solid rgba(232,255,71,.15)", borderRadius:8, padding:"7px 10px" }}>
      <span style={{ fontSize:".8rem", flexShrink:0, marginTop:1 }}>✦</span>
      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(232,255,71,.9)", lineHeight:1.5 }}>{reason}</p>
    </div>
  );
};

// ── Interest match bar ────────────────────────────────────────────────────────
const InterestOverlap = ({ myInterests, theirInterests }) => {
  const shared  = theirInterests.filter(i => myInterests.includes(i));
  const unique  = theirInterests.filter(i => !myInterests.includes(i));
  return (
    <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginTop:8 }}>
      {shared.map(i => (
        <span key={i} style={{ padding:"3px 9px", borderRadius:100, fontSize:".68rem", fontWeight:600, background:"rgba(232,255,71,.12)", color:"#e8ff47", border:"1px solid rgba(232,255,71,.2)" }}>
          {i} ✓
        </span>
      ))}
      {unique.slice(0,2).map(i => (
        <span key={i} style={{ padding:"3px 9px", borderRadius:100, fontSize:".68rem", fontWeight:600, background:"rgba(255,255,255,.06)", color:"rgba(240,237,232,.5)" }}>
          {i}
        </span>
      ))}
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
const MatchSuggestions = ({ setScreen, setActiveChat, setPoints }) => {
  const [suggestions,  setSuggestions]  = useState([]);
  const [summary,      setSummary]      = useState(null);
  const [summaryLoad,  setSummaryLoad]  = useState(true);
  const [likedIds,     setLikedIds]     = useState([]);
  const [passedIds,    setPassedIds]    = useState([]);
  const [activeTab,    setActiveTab]    = useState("forYou"); // forYou | trending | new
  const [toast,        setToast]        = useState(null);
  const [refreshing,   setRefreshing]   = useState(false);

  const showToast = (msg, color = "#e8ff47") => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2200);
  };

  // ── Pick suggestions based on tab ─────────────────────────────────────────
  const getSuggestions = useCallback((tab) => {
    const pool = ALL_BROWSE.filter(m => !passedIds.includes(m.id));
    if (tab === "forYou") {
      // Highest match % with shared interests
      return [...pool]
        .filter(m => m.mutualInterests?.length > 0)
        .sort((a, b) => b.match - a.match)
        .slice(0, 5);
    }
    if (tab === "trending") {
      // Online users first, then by match
      return [...pool]
        .sort((a, b) => (b.online ? 1:0) - (a.online ? 1:0) || b.match - a.match)
        .slice(0, 5);
    }
    if (tab === "new") {
      // Newest IDs (highest id = newest)
      return [...pool].sort((a, b) => b.id - a.id).slice(0, 5);
    }
    return pool.slice(0, 5);
  }, [passedIds]);

  // ── Load suggestions + AI summary ────────────────────────────────────────
  const loadSuggestions = useCallback(async (tab = activeTab) => {
    const s = getSuggestions(tab);
    setSuggestions(s);
    setSummaryLoad(true);
    setSummary(null);
    if (s.length > 0) {
      try {
        const text = await getAISuggestionSummary(MY_PROFILE, s.slice(0,3));
        setSummary(text);
      } catch {
        setSummary("Some great matches are ready for you today — go say hello!");
      } finally {
        setSummaryLoad(false);
      }
    } else {
      setSummaryLoad(false);
    }
  }, [activeTab, getSuggestions]);

  useEffect(() => { loadSuggestions(activeTab); }, [activeTab]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSuggestions(activeTab);
    setRefreshing(false);
    showToast("Suggestions refreshed ✓");
  };

  const handleLike = m => {
    setLikedIds(p => [...p, m.id]);
    setPoints(10);
    showToast(`❤️ Liked ${m.name}! +10 pts`, "#ff6482");
  };

  const handlePass = m => {
    setPassedIds(p => [...p, m.id]);
    setSuggestions(prev => prev.filter(s => s.id !== m.id));
    showToast("Passed", "rgba(240,237,232,.4)");
  };

  const handleChat = m => {
    setActiveChat(m);
    setScreen("chat");
  };

  const tabs = [
    { id:"forYou",   label:"✦ For You",   sub:"Best matches"  },
    { id:"trending", label:"🔥 Active",    sub:"Online now"    },
    { id:"new",      label:"✨ New",       sub:"Just joined"   },
  ];

  return (
    <div style={{ marginLeft:68, minHeight:"100vh", background:"#0b0b10", fontFamily:"'Syne',sans-serif", color:"#f0ede8" }}>
      {toast && <Toast msg={toast.msg} color={toast.color} />}
      <style>{`
        @keyframes skeletonShimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .s-tab { padding:10px 18px; border-radius:12px; border:none; font-family:'Syne',sans-serif; font-weight:600; font-size:.82rem; cursor:pointer; transition:all .2s; text-align:left; }
        .s-tab.on  { background:rgba(232,255,71,.12); color:#e8ff47; border:1px solid rgba(232,255,71,.25); }
        .s-tab.off { background:rgba(255,255,255,.04); color:rgba(240,237,232,.5); border:1px solid rgba(255,255,255,.08); }
        .s-tab.off:hover { background:rgba(255,255,255,.07); color:#f0ede8; }
        .match-card-lg { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:20px; overflow:hidden; transition:border-color .25s, transform .25s; }
        .match-card-lg:hover { border-color:rgba(255,255,255,.15); transform:translateY(-2px); }
        .action-btn-sm { border:none; border-radius:10px; padding:10px 16px; font-family:'Syne',sans-serif; font-weight:700; font-size:.78rem; cursor:pointer; transition:all .2s; display:flex; align-items:center; gap:6px; }
        .action-btn-sm:hover { transform:translateY(-1px); }
        .refresh-btn { background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); border-radius:10px; padding:9px 16px; cursor:pointer; color:rgba(240,237,232,.6); font-family:'Syne',sans-serif; font-weight:600; font-size:.78rem; transition:all .2s; display:flex; align-items:center; gap:6px; }
        .refresh-btn:hover { border-color:rgba(255,255,255,.22); color:#f0ede8; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .spinning { animation:spin 1s linear infinite; display:inline-block; }
      `}</style>

      <div style={{ maxWidth:720, margin:"0 auto", padding:"28px 22px" }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24, flexWrap:"wrap", gap:12 }}>
          <div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.35)", marginBottom:4, letterSpacing:".07em", textTransform:"uppercase" }}>Powered by AI</p>
            <h1 style={{ fontSize:"1.9rem", fontWeight:800, letterSpacing:"-.03em" }}>Suggested for you</h1>
          </div>
          <button className="refresh-btn" onClick={handleRefresh} disabled={refreshing}>
            <span className={refreshing ? "spinning" : ""}>↻</span>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* AI summary banner */}
        <div style={{ background:"linear-gradient(135deg,rgba(232,255,71,.08),rgba(124,111,255,.06))", border:"1px solid rgba(232,255,71,.15)", borderRadius:16, padding:"18px 20px", marginBottom:22 }}>
          <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
            <div style={{ width:36, height:36, borderRadius:10, background:"rgba(232,255,71,.12)", border:"1px solid rgba(232,255,71,.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1rem", flexShrink:0 }}>✦</div>
            <div style={{ flex:1 }}>
              <p style={{ fontWeight:700, fontSize:".82rem", color:"#e8ff47", marginBottom:5, letterSpacing:".04em", textTransform:"uppercase" }}>Sparq AI</p>
              {summaryLoad
                ? <><Skeleton width="100%" height={13} style={{ marginBottom:6 }} /><Skeleton width="75%" height={13} /></>
                : <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".88rem", color:"rgba(240,237,232,.75)", lineHeight:1.6 }}>{summary}</p>
              }
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:22 }}>
          {tabs.map(t => (
            <button key={t.id} className={`s-tab ${activeTab===t.id ? "on":"off"}`} onClick={() => setActiveTab(t.id)}>
              <span style={{ display:"block" }}>{t.label}</span>
              <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", fontWeight:400, opacity:.6 }}>{t.sub}</span>
            </button>
          ))}
        </div>

        {/* Suggestion cards */}
        {suggestions.filter(m => !passedIds.includes(m.id)).length === 0 ? (
          <div style={{ textAlign:"center", padding:"60px 0" }}>
            <p style={{ fontSize:"2.5rem", marginBottom:12 }}>🌙</p>
            <p style={{ fontWeight:700, marginBottom:8 }}>All caught up!</p>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".85rem", color:"rgba(240,237,232,.4)", marginBottom:20 }}>Check back soon for new suggestions</p>
            <button className="btn-primary" onClick={handleRefresh}>Refresh suggestions</button>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {suggestions.filter(m => !passedIds.includes(m.id)).map((m, idx) => (
              <div key={m.id} className="match-card-lg" style={{ animation:`popIn .25s ease ${idx * 0.06}s both` }}>
                <div style={{ display:"flex", gap:0 }}>

                  {/* Left: avatar strip */}
                  <div style={{ width:100, background:m.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, position:"relative" }}>
                    <span style={{ fontSize:"2.6rem" }}>{m.emoji}</span>
                    {m.online && (
                      <div style={{ position:"absolute", bottom:10, left:"50%", transform:"translateX(-50%)", background:"#4ade80", borderRadius:100, padding:"2px 8px", fontSize:".58rem", fontWeight:800, color:"#0b0b10", whiteSpace:"nowrap" }}>
                        ONLINE
                      </div>
                    )}
                    {/* Rank badge */}
                    {idx === 0 && (
                      <div style={{ position:"absolute", top:10, left:"50%", transform:"translateX(-50%)", background:"#e8ff47", borderRadius:100, padding:"2px 8px", fontSize:".58rem", fontWeight:800, color:"#0b0b10", whiteSpace:"nowrap" }}>
                        #1 Pick
                      </div>
                    )}
                  </div>

                  {/* Right: details */}
                  <div style={{ flex:1, padding:"18px 18px 16px", minWidth:0 }}>
                    <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:6 }}>
                      <div>
                        <p style={{ fontWeight:800, fontSize:"1rem", letterSpacing:"-.01em" }}>{m.name}, {m.age}</p>
                        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.4)", marginTop:1 }}>📍 {m.location}</p>
                      </div>
                      {/* Match % ring */}
                      <div style={{ textAlign:"center", flexShrink:0 }}>
                        <div style={{ width:44, height:44, borderRadius:"50%", border:`3px solid ${m.match>=90 ? "#e8ff47":m.match>=80 ? "#c4b9ff":"rgba(255,255,255,.2)"}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                          <span style={{ fontWeight:800, fontSize:".75rem", color:m.match>=90 ? "#e8ff47":m.match>=80 ? "#c4b9ff":"#f0ede8" }}>{m.match}%</span>
                        </div>
                        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".58rem", color:"rgba(240,237,232,.3)", marginTop:3 }}>match</p>
                      </div>
                    </div>

                    {/* Bio */}
                    {m.bio && (
                      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.55)", lineHeight:1.55, marginBottom:8, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>
                        "{m.bio}"
                      </p>
                    )}

                    {/* Shared interests */}
                    <InterestOverlap myInterests={MY_PROFILE.interests} theirInterests={m.interests} />

                    {/* AI reason */}
                    <AIReason matchId={m.id} myProfile={MY_PROFILE} match={m} />

                    {/* Actions */}
                    <div style={{ display:"flex", gap:8, marginTop:14 }}>
                      <button
                        className="action-btn-sm"
                        style={{ background:"rgba(255,100,130,.1)", border:"1px solid rgba(255,100,130,.25)", color:"#ff6482" }}
                        onClick={() => handlePass(m)}
                      >
                        ✕ Pass
                      </button>
                      <button
                        className="action-btn-sm"
                        style={{ background:likedIds.includes(m.id) ? "rgba(255,100,130,.2)":"rgba(255,255,255,.05)", border:`1px solid ${likedIds.includes(m.id) ? "#ff6482":"rgba(255,255,255,.12)"}`, color:likedIds.includes(m.id) ? "#ff6482":"rgba(240,237,232,.7)" }}
                        onClick={() => !likedIds.includes(m.id) && handleLike(m)}
                      >
                        {likedIds.includes(m.id) ? "❤️ Liked" : "♡ Like"}
                      </button>
                      <button
                        className="action-btn-sm"
                        style={{ background:"rgba(232,255,71,.1)", border:"1px solid rgba(232,255,71,.25)", color:"#e8ff47", flex:1, justifyContent:"center" }}
                        onClick={() => handleChat(m)}
                      >
                        💬 Start chat
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* See all matches link */}
        {suggestions.length > 0 && (
          <div style={{ textAlign:"center", marginTop:24 }}>
            <button
              style={{ background:"none", border:"none", color:"rgba(240,237,232,.4)", fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", cursor:"pointer", transition:"color .2s" }}
              onClick={() => setScreen("dashboard")}
              onMouseEnter={e => e.target.style.color="#e8ff47"}
              onMouseLeave={e => e.target.style.color="rgba(240,237,232,.4)"}
            >
              Browse all matches →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchSuggestions;
