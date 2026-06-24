// src/components/Games.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Toast } from './Shared';
import { MATCHES_DATA, WORD_CHAINS, TRIVIA_QS } from '../data/appData';

const Games = ({ setScreen, points, setPoints, gameMatch }) => {
  const [gs,        setGs]        = useState(gameMatch ? "select" : "lobby");
  const [gameType,  setGameType]  = useState(null);
  const [selMatch,  setSelMatch]  = useState(gameMatch || null);

  // Word game state
  const [wordChain,   setWordChain]   = useState([]);
  const [wordInput,   setWordInput]   = useState("");
  const [wordTimer,   setWordTimer]   = useState(12);
  const [wordScore,   setWordScore]   = useState(0);
  const [wordHistory, setWordHistory] = useState([]);
  const [wordStatus,  setWordStatus]  = useState(null);
  const [currentWord, setCurrentWord] = useState("");
  const [theirTurn,   setTheirTurn]   = useState(false);

  // Trivia state
  const [triviaIdx,   setTriviaIdx]   = useState(0);
  const [triviaTimer, setTriviaTimer] = useState(15);
  const [triviaScore, setTriviaScore] = useState(0);
  const [theirScore,  setTheirScore]  = useState(0);
  const [selected,    setSelected]    = useState(null);
  const [answered,    setAnswered]    = useState(false);
  const [triviaHist,  setTriviaHist]  = useState([]);

  const [toast, setToast] = useState(null);
  const timerRef  = useRef(null);
  const roundRef  = useRef(0);
  const bottomRef = useRef(null);

  const showToast = (msg, color) => { setToast({ msg, color }); setTimeout(() => setToast(null), 2200); };
  const tc = (t, max) => { const p = t/max; return p>.5 ? "#e8ff47" : p>.25 ? "#ffa94d" : "#ff6b6b"; };

  // Word timer
  useEffect(() => {
    if (gs !== "word" || theirTurn || wordStatus) return;
    if (wordTimer <= 0) { handleWordTimeout(); return; }
    timerRef.current = setTimeout(() => setWordTimer(t => t-1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [gs, wordTimer, theirTurn, wordStatus]);

  // Trivia timer
  useEffect(() => {
    if (gs !== "trivia" || answered) return;
    if (triviaTimer <= 0) { handleTriviaAnswer(null); return; }
    timerRef.current = setTimeout(() => setTriviaTimer(t => t-1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [gs, triviaTimer, answered]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [wordHistory, theirTurn]);

  const startWord = m => {
    setSelMatch(m); setGameType("word");
    const chain = WORD_CHAINS[Math.floor(Math.random() * WORD_CHAINS.length)];
    roundRef.current = 0;
    setWordChain(chain); setCurrentWord(chain[0]); setWordScore(0);
    setWordHistory([{ word:chain[0], from:"prompt" }]);
    setWordTimer(12); setWordStatus(null); setTheirTurn(false); setWordInput("");
    setGs("word");
  };

  const startTrivia = m => {
    setSelMatch(m); setGameType("trivia");
    setTriviaIdx(0); setTriviaScore(0); setTheirScore(0);
    setSelected(null); setAnswered(false); setTriviaTimer(15); setTriviaHist([]);
    setGs("trivia");
  };

  const handleWordSubmit = () => {
    if (!wordInput.trim()) return;
    clearTimeout(timerRef.current);
    const pts = Math.max(5, wordTimer);
    setWordHistory(h => [...h, { word:wordInput.trim(), from:"me", pts }]);
    setWordScore(s => s + pts); setWordStatus("correct"); setWordInput("");
    setTimeout(() => {
      setWordStatus(null); setTheirTurn(true);
      setTimeout(() => {
        const idx = roundRef.current;
        const theirWord = wordChain[idx+1] || "✨";
        const nextWord  = wordChain[idx+2] || null;
        setWordHistory(h => [...h, { word:theirWord, from:"them" }]);
        roundRef.current = idx + 2;
        setCurrentWord(nextWord); setTheirTurn(false); setWordTimer(12);
        if (!nextWord || idx+2 >= wordChain.length-1) setTimeout(() => setGs("result"), 900);
      }, 1400 + Math.random()*700);
    }, 700);
  };

  const handleWordTimeout = () => {
    clearTimeout(timerRef.current); setWordStatus("timeout");
    setWordHistory(h => [...h, { word:"⏱ Time up!", from:"me", correct:false }]);
    setTimeout(() => setGs("result"), 1400);
  };

  const handleTriviaAnswer = idx => {
    if (answered) return;
    clearTimeout(timerRef.current); setSelected(idx); setAnswered(true);
    const q = TRIVIA_QS[triviaIdx];
    const correct  = idx === q.answer;
    const pts      = correct ? Math.max(5, triviaTimer) : 0;
    const theirPts = Math.random() > .4 ? Math.floor(Math.random()*12)+4 : 0;
    setTriviaScore(s => s + pts); setTheirScore(s => s + theirPts);
    setTriviaHist(h => [...h, { q:q.q, correct, pts }]);
    setTimeout(() => {
      if (triviaIdx+1 >= TRIVIA_QS.length) setGs("result");
      else { setTriviaIdx(i => i+1); setSelected(null); setAnswered(false); setTriviaTimer(15); }
    }, 1800);
  };

  const totalEarned = gameType === "trivia" ? triviaScore : wordScore;

  return (
    <div style={{ marginLeft:68, minHeight:"100vh", background:"#0b0b10", fontFamily:"'Syne',sans-serif" }}>
      {toast && <Toast msg={toast.msg} color={toast.color} />}
      <style>{`
        .g-card { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:18px; padding:22px; transition:border-color .25s,transform .25s; cursor:pointer; }
        .g-card:hover { border-color:rgba(232,255,71,.3); transform:translateY(-3px); }
        .m-row { display:flex; align-items:center; gap:11px; padding:12px 14px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:12px; cursor:pointer; transition:all .2s; margin-bottom:9px; }
        .m-row:hover { border-color:rgba(232,255,71,.3); }
        .m-row.sel { border-color:#e8ff47; background:rgba(232,255,71,.06); }
        .word-bub { padding:8px 15px; border-radius:100px; font-family:'DM Sans',sans-serif; font-size:.86rem; font-weight:500; display:inline-block; animation:popIn .22s ease; }
        .wb-me     { background:#e8ff47; color:#0b0b10; }
        .wb-them   { background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.1); color:#f0ede8; }
        .wb-prompt { background:rgba(124,111,255,.15); border:1px solid rgba(124,111,255,.3); color:#c4b9ff; font-weight:700; }
        .wb-wrong  { background:rgba(255,107,107,.12); border:1px solid rgba(255,107,107,.3); color:#ff6b6b; }
        .opt-btn { width:100%; padding:12px 16px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1); border-radius:12px; color:#f0ede8; font-family:'DM Sans',sans-serif; font-size:.86rem; font-weight:500; cursor:pointer; text-align:left; transition:all .18s; display:flex; align-items:center; gap:10px; margin-bottom:8px; }
        .opt-btn:hover:not(:disabled) { border-color:rgba(232,255,71,.35); background:rgba(232,255,71,.04); }
        .opt-btn:disabled { cursor:default; }
        .opt-correct { background:rgba(74,222,128,.1)!important; border-color:#4ade80!important; color:#4ade80!important; }
        .opt-wrong   { background:rgba(255,107,107,.08)!important; border-color:#ff6b6b!important; color:#ff6b6b!important; }
        .opt-neutral { opacity:.38; }
        .pbar { height:4px; background:rgba(255,255,255,.08); border-radius:2px; overflow:hidden; }
        .pbar-f { height:100%; border-radius:2px; transition:width .4s; }
        .lbrow { display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:rgba(255,255,255,.03); border-radius:10px; margin-bottom:6px; }
      `}</style>

      {/* Top bar */}
      <div style={{ padding:"16px 22px", borderBottom:"1px solid rgba(255,255,255,.06)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.35)", letterSpacing:".07em", textTransform:"uppercase", marginBottom:2 }}>Games Room</p>
          <h1 style={{ fontSize:"1.7rem", fontWeight:800, letterSpacing:"-.03em" }}>Icebreakers</h1>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:9 }}>
          <div style={{ background:"rgba(232,255,71,.1)", border:"1px solid rgba(232,255,71,.2)", borderRadius:9, padding:"6px 13px", display:"flex", gap:5, alignItems:"center" }}>
            <span>⚡</span><span style={{ fontWeight:800, fontSize:".84rem", color:"#e8ff47" }}>{points} pts</span>
          </div>
          {gs !== "lobby" && <button className="btn-ghost" style={{ padding:"7px 14px", fontSize:".76rem" }} onClick={() => { setGs("lobby"); setGameType(null); setSelMatch(gameMatch||null); }}>← Lobby</button>}
        </div>
      </div>

      <div style={{ maxWidth:760, margin:"0 auto", padding:"24px 22px" }}>

        {/* ── LOBBY ── */}
        {gs === "lobby" && (
          <>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:24 }}>
              {[
                { type:"word",   icon:"🔤", title:"Word Association", desc:"Take turns with associated words — beat the clock for bonus points.", pts:"+5–12 pts/word"     },
                { type:"trivia", icon:"🧠", title:"Interest Trivia",   desc:"Answer questions based on shared interests. Who knows more?",       pts:"+5–15 pts/question" },
              ].map(g => (
                <div key={g.type} className="g-card" onClick={() => { setGameType(g.type); setGs("select"); }} style={{ borderColor:gameType===g.type ? "rgba(232,255,71,.45)":undefined }}>
                  <div style={{ fontSize:"1.9rem", marginBottom:11 }}>{g.icon}</div>
                  <h3 style={{ fontWeight:700, fontSize:".96rem", marginBottom:7 }}>{g.title}</h3>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.45)", lineHeight:1.65, marginBottom:12 }}>{g.desc}</p>
                  <span style={{ background:"rgba(232,255,71,.1)", color:"#e8ff47", borderRadius:100, padding:"3px 10px", fontSize:".68rem", fontWeight:700 }}>{g.pts}</span>
                  {gameType === g.type && <div style={{ marginTop:10, color:"#e8ff47", fontSize:".76rem", fontWeight:700 }}>✓ Selected</div>}
                </div>
              ))}
            </div>

            <p style={{ fontWeight:700, marginBottom:11, fontSize:".86rem" }}>🏆 Leaderboard</p>
            {[{ name:"You", points, emoji:"😊" }, ...MATCHES_DATA].sort((a,b) => b.points - a.points).map((p,i) => (
              <div key={i} className="lbrow">
                <div style={{ display:"flex", alignItems:"center", gap:11 }}>
                  <span style={{ fontWeight:800, fontSize:".95rem", color:i===0 ? "#e8ff47":"rgba(240,237,232,.25)", width:20 }}>#{i+1}</span>
                  <span style={{ fontSize:"1rem" }}>{p.emoji}</span>
                  <span style={{ fontWeight:600, fontSize:".86rem" }}>{p.name}</span>
                  {p.name === "You" && <span style={{ background:"rgba(232,255,71,.12)", color:"#e8ff47", borderRadius:100, padding:"1px 8px", fontSize:".6rem", fontWeight:700 }}>YOU</span>}
                </div>
                <span style={{ fontWeight:700, fontSize:".83rem", color:i===0 ? "#e8ff47":"rgba(240,237,232,.45)" }}>{p.points} pts</span>
              </div>
            ))}
          </>
        )}

        {/* ── SELECT MATCH ── */}
        {gs === "select" && (
          <div style={{ animation:"popIn .22s ease" }}>
            <p style={{ fontWeight:700, marginBottom:14, fontSize:".9rem" }}>Who do you want to play with?</p>
            {MATCHES_DATA.map(m => (
              <div key={m.id} className={`m-row ${selMatch?.id===m.id ? "sel":""}`} onClick={() => setSelMatch(m)}>
                <div style={{ position:"relative" }}>
                  <div style={{ width:40, height:40, borderRadius:"50%", background:m.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.25rem" }}>{m.emoji}</div>
                  {m.online && <div style={{ position:"absolute", bottom:0, right:0, width:9, height:9, background:"#4ade80", borderRadius:"50%", border:"2px solid #0b0b10" }} />}
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ fontWeight:700, fontSize:".86rem" }}>{m.name}</p>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:m.online ? "#4ade80":"rgba(240,237,232,.35)" }}>{m.online ? "Online now":"Offline"}</p>
                </div>
                {selMatch?.id === m.id && <span style={{ color:"#e8ff47", fontWeight:700 }}>✓</span>}
              </div>
            ))}
            <button className="btn-primary" style={{ width:"100%", marginTop:6 }} disabled={!selMatch} onClick={() => gameType==="word" ? startWord(selMatch) : startTrivia(selMatch)}>
              {gameType==="word" ? "🔤 Start Word Association" : "🧠 Start Trivia"} →
            </button>
          </div>
        )}

        {/* ── WORD GAME ── */}
        {gs === "word" && selMatch && (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <div className="badge" style={{ marginBottom:6 }}>Word Association</div>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", color:"rgba(240,237,232,.4)", marginTop:4 }}>with {selMatch.name} {selMatch.emoji}</p>
              </div>
              <div style={{ textAlign:"right" }}>
                <p style={{ fontWeight:800, fontSize:"1.5rem", color:"#e8ff47" }}>{wordScore}</p>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".66rem", color:"rgba(240,237,232,.35)" }}>your pts</p>
              </div>
            </div>

            {!theirTurn && !wordStatus && (
              <div style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:12, padding:"12px 16px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:7 }}>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.4)" }}>Your turn — type a related word</p>
                  <p style={{ fontWeight:800, fontSize:".86rem", color:tc(wordTimer,12) }}>{wordTimer}s</p>
                </div>
                <div className="pbar"><div className="pbar-f" style={{ width:`${(wordTimer/12)*100}%`, background:tc(wordTimer,12) }} /></div>
              </div>
            )}

            {theirTurn && (
              <div style={{ background:"rgba(124,111,255,.08)", border:"1px solid rgba(124,111,255,.2)", borderRadius:12, padding:"12px 16px", textAlign:"center" }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".84rem", color:"#c4b9ff", marginBottom:7 }}>{selMatch.emoji} {selMatch.name} is thinking...</p>
                <div style={{ display:"flex", gap:5, justifyContent:"center" }}>
                  {[0,.2,.4].map((d,i) => <div key={i} style={{ width:6, height:6, borderRadius:"50%", background:"#c4b9ff", animation:"typingPulse 1.2s ease-in-out infinite", animationDelay:`${d}s` }} />)}
                </div>
              </div>
            )}

            <div style={{ background:"rgba(255,255,255,.03)", border:"1px solid rgba(255,255,255,.06)", borderRadius:15, padding:"14px", minHeight:180, display:"flex", flexDirection:"column", gap:8, overflowY:"auto", maxHeight:260 }}>
              {wordHistory.map((w,i) => (
                <div key={i} style={{ display:"flex", justifyContent:w.from==="me" ? "flex-end":w.from==="prompt" ? "center":"flex-start" }}>
                  <div className={`word-bub ${w.from==="me" ? "wb-me":w.from==="them" ? "wb-them":"wb-prompt"} ${w.correct===false ? "wb-wrong":""}`}>
                    {w.from==="prompt" && "🎯 "}{w.word}
                    {w.from==="me" && w.pts && <span style={{ marginLeft:7, opacity:.65, fontSize:".74rem" }}>+{w.pts}pts</span>}
                  </div>
                </div>
              ))}
              {wordStatus==="correct" && <div style={{ textAlign:"center" }}><span style={{ color:"#4ade80", fontWeight:700, fontSize:".8rem" }}>✓ Nice one!</span></div>}
              {wordStatus==="timeout" && <div style={{ textAlign:"center" }}><span style={{ color:"#ff6b6b", fontWeight:700, fontSize:".8rem" }}>⏱ Time's up!</span></div>}
              <div ref={bottomRef} />
            </div>

            {currentWord && !theirTurn && (
              <div style={{ textAlign:"center" }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".73rem", color:"rgba(240,237,232,.3)", marginBottom:5 }}>What word comes to mind?</p>
                <p style={{ fontSize:"2.1rem", fontWeight:800, letterSpacing:"-.02em", color:"#e8ff47" }}>{currentWord}</p>
              </div>
            )}

            {!theirTurn && !wordStatus && currentWord && (
              <div style={{ display:"flex", gap:9 }}>
                <input style={{ flex:1, background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,255,255,.12)", borderRadius:11, padding:"12px 14px", color:"#f0ede8", fontFamily:"'DM Sans',sans-serif", fontSize:".9rem", outline:"none" }} placeholder="Type your word and press Enter..." value={wordInput} onChange={e => setWordInput(e.target.value)} onKeyDown={e => e.key==="Enter" && handleWordSubmit()} autoFocus />
                <button className="btn-primary" style={{ padding:"11px 18px", flexShrink:0 }} onClick={handleWordSubmit} disabled={!wordInput.trim()}>→</button>
              </div>
            )}
          </div>
        )}

        {/* ── TRIVIA ── */}
        {gs === "trivia" && selMatch && (
          <div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr auto 1fr", gap:11, alignItems:"center", marginBottom:18 }}>
              <div style={{ background:"rgba(232,255,71,.08)", border:"1px solid rgba(232,255,71,.2)", borderRadius:12, padding:"12px", textAlign:"center" }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".66rem", color:"rgba(240,237,232,.4)", marginBottom:4 }}>You</p>
                <p style={{ fontWeight:800, fontSize:"1.6rem", color:"#e8ff47" }}>{triviaScore}</p>
              </div>
              <div style={{ textAlign:"center" }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".66rem", color:"rgba(240,237,232,.3)", marginBottom:2 }}>{triviaIdx+1}/{TRIVIA_QS.length}</p>
                <p style={{ fontWeight:800, fontSize:".96rem" }}>VS</p>
              </div>
              <div style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:12, padding:"12px", textAlign:"center" }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".66rem", color:"rgba(240,237,232,.4)", marginBottom:4 }}>{selMatch.name} {selMatch.emoji}</p>
                <p style={{ fontWeight:800, fontSize:"1.6rem" }}>{theirScore}</p>
              </div>
            </div>
            <div className="pbar" style={{ marginBottom:16 }}><div className="pbar-f" style={{ width:`${(triviaIdx/TRIVIA_QS.length)*100}%`, background:"#e8ff47" }} /></div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <span style={{ background:"rgba(255,150,50,.1)", color:"#ffa94d", border:"1px solid rgba(255,150,50,.25)", borderRadius:100, padding:"3px 12px", fontSize:".68rem", fontWeight:700, textTransform:"uppercase", letterSpacing:".08em" }}>{TRIVIA_QS[triviaIdx].category}</span>
              <div style={{ width:38, height:38, borderRadius:"50%", border:`3px solid ${tc(triviaTimer,15)}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <span style={{ fontWeight:800, fontSize:".8rem", color:tc(triviaTimer,15) }}>{triviaTimer}</span>
              </div>
            </div>
            <div style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:15, padding:"19px", marginBottom:14 }}>
              <p style={{ fontWeight:700, fontSize:"1rem", lineHeight:1.55, letterSpacing:"-.01em" }}>{TRIVIA_QS[triviaIdx].q}</p>
            </div>
            {TRIVIA_QS[triviaIdx].options.map((opt,i) => {
              let cls = "";
              if (answered) { if (i===TRIVIA_QS[triviaIdx].answer) cls="opt-correct"; else if (i===selected) cls="opt-wrong"; else cls="opt-neutral"; }
              return (
                <button key={i} className={`opt-btn ${cls}`} onClick={() => handleTriviaAnswer(i)} disabled={answered}>
                  <span style={{ width:25, height:25, borderRadius:"50%", background:"rgba(255,255,255,.07)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:".7rem", fontWeight:700, flexShrink:0 }}>{["A","B","C","D"][i]}</span>
                  <span style={{ flex:1 }}>{opt}</span>
                  {answered && i===TRIVIA_QS[triviaIdx].answer && <span style={{ color:"#4ade80" }}>✓</span>}
                  {answered && i===selected && i!==TRIVIA_QS[triviaIdx].answer && <span style={{ color:"#ff6b6b" }}>✕</span>}
                </button>
              );
            })}
            {answered && (
              <div style={{ textAlign:"center", marginTop:12, animation:"popIn .2s ease" }}>
                {selected===TRIVIA_QS[triviaIdx].answer ? <p style={{ color:"#4ade80", fontWeight:700 }}>✓ Correct! +{Math.max(5,triviaTimer)} pts</p>
                  : selected===null ? <p style={{ color:"#ffa94d", fontWeight:700 }}>⏱ Time's up!</p>
                  : <p style={{ color:"#ff6b6b", fontWeight:700 }}>✕ Not quite</p>}
              </div>
            )}
          </div>
        )}

        {/* ── RESULT ── */}
        {gs === "result" && selMatch && (
          <div style={{ textAlign:"center", animation:"popIn .3s ease" }}>
            <div style={{ fontSize:"3.2rem", marginBottom:12 }}>
              {gameType==="trivia" ? (triviaScore>theirScore ? "🏆" : triviaScore===theirScore ? "🤝" : "😅") : "🎉"}
            </div>
            <div className="badge" style={{ marginBottom:11 }}>Game Over</div>
            <h2 style={{ fontSize:"1.9rem", fontWeight:800, letterSpacing:"-.03em", marginBottom:7 }}>
              {gameType==="trivia" ? (triviaScore>theirScore ? "You won!" : triviaScore===theirScore ? "It's a tie!" : `${selMatch.name} wins!`) : "Nice round!"}
            </h2>
            <p style={{ fontFamily:"'DM Sans',sans-serif", color:"rgba(240,237,232,.4)", marginBottom:22, fontSize:".86rem" }}>
              Played with {selMatch.name} {selMatch.emoji}
            </p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:18 }}>
              <div style={{ background:"rgba(232,255,71,.08)", border:"1px solid rgba(232,255,71,.2)", borderRadius:14, padding:16 }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:"rgba(240,237,232,.4)", marginBottom:5 }}>Your score</p>
                <p style={{ fontWeight:800, fontSize:"1.9rem", color:"#e8ff47" }}>{totalEarned}</p>
              </div>
              <div style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:14, padding:16 }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:"rgba(240,237,232,.4)", marginBottom:5 }}>{selMatch.name}'s score</p>
                <p style={{ fontWeight:800, fontSize:"1.9rem" }}>{gameType==="trivia" ? theirScore : Math.floor(totalEarned*.8)}</p>
              </div>
            </div>
            <div style={{ background:"rgba(232,255,71,.06)", border:"1px solid rgba(232,255,71,.15)", borderRadius:14, padding:"15px 22px", marginBottom:20 }}>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", color:"rgba(240,237,232,.45)", marginBottom:5 }}>Points earned this round</p>
              <p style={{ fontWeight:800, fontSize:"1.5rem", color:"#e8ff47" }}>+{totalEarned} pts</p>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:"rgba(232,255,71,.45)", marginTop:4 }}>New total: {points + totalEarned} pts</p>
            </div>
            {gameType==="trivia" && triviaHist.length > 0 && (
              <div style={{ textAlign:"left", marginBottom:20 }}>
                <p style={{ fontWeight:700, marginBottom:10, fontSize:".84rem" }}>Round summary</p>
                {triviaHist.map((h,i) => (
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"7px 0", borderBottom:"1px solid rgba(255,255,255,.05)" }}>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.45)", flex:1, marginRight:10, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{h.q}</p>
                    <span style={{ fontWeight:700, fontSize:".73rem", color:h.correct ? "#4ade80":"#ff6b6b", flexShrink:0 }}>{h.correct ? `+${h.pts}` : "✕"}</span>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:9 }}>
              <button className="btn-primary" style={{ flex:1 }} onClick={() => { setPoints(totalEarned); showToast(`⚡ +${totalEarned} pts claimed!`,"#e8ff47"); setGs("lobby"); setGameType(null); }}>
                ⚡ Claim {totalEarned} pts
              </button>
              <button className="btn-ghost" onClick={() => gameType==="word" ? startWord(selMatch) : startTrivia(selMatch)}>
                Rematch
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Games;
