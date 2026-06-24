// src/components/Rewards.jsx
import React, { useState } from 'react';
import { Toast } from './Shared';
import { LEVELS, REWARDS_DATA } from '../data/appData';

const Rewards = ({ points, setPoints }) => {
  const [rewards,    setRewards]    = useState(REWARDS_DATA);
  const [activeTab,  setActiveTab]  = useState("rewards");
  const [activeCat,  setActiveCat]  = useState("All");
  const [unlocking,  setUnlocking]  = useState(null);
  const [toast,      setToast]      = useState(null);

  const showToast = (msg, color) => { setToast({ msg, color }); setTimeout(() => setToast(null), 2200); };

  const curLv  = LEVELS.slice().reverse().find(l => points >= l.min) || LEVELS[0];
  const nextLv = LEVELS.find(l => l.min > points);
  const pct    = nextLv ? Math.min(100, ((points - curLv.min) / (nextLv.min - curLv.min)) * 100) : 100;
  const unlockedCount = rewards.filter(r => r.unlocked).length;

  const handleUnlock = r => {
    if (r.unlocked || points < r.pts) return;
    setUnlocking(r.id);
    setTimeout(() => {
      setRewards(prev => prev.map(rw => rw.id === r.id ? { ...rw, unlocked:true } : rw));
      setUnlocking(null);
      showToast(`🎉 ${r.title} unlocked!`, "#e8ff47");
    }, 900);
  };

  const cats     = ["All","Matching","Chat","Games","Visibility","Profile"];
  const filtered = rewards.filter(r => activeCat === "All" || r.category === activeCat);

  const history = [
    { action:"Won trivia round vs Amara",    pts:14, time:"2h ago",     icon:"🧠" },
    { action:"Word association with Kofi",   pts:10, time:"5h ago",     icon:"🔤" },
    { action:"Daily login bonus",            pts:5,  time:"Today",      icon:"📅" },
    { action:"Trivia round vs Sofia",        pts:12, time:"Yesterday",  icon:"🧠" },
    { action:"First match bonus",            pts:20, time:"2 days ago", icon:"🎯" },
    { action:"Profile completed",            pts:15, time:"3 days ago", icon:"✦"  },
  ];

  return (
    <div style={{ marginLeft:68, minHeight:"100vh", background:"#0b0b10", fontFamily:"'Syne',sans-serif" }}>
      {toast && <Toast msg={toast.msg} color={toast.color} />}
      <style>{`
        .r-tab { padding:8px 18px; border-radius:100px; border:none; font-family:'Syne',sans-serif; font-weight:600; font-size:.8rem; cursor:pointer; transition:all .2s; letter-spacing:.03em; }
        .r-tab.on  { background:#e8ff47; color:#0b0b10; }
        .r-tab.off { background:rgba(255,255,255,.05); color:rgba(240,237,232,.45); }
        .r-tab.off:hover { background:rgba(255,255,255,.09); color:#f0ede8; }
        .r-card { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.07); border-radius:15px; padding:17px; transition:all .25s; position:relative; overflow:hidden; }
        .r-card.can-u { border-color:rgba(232,255,71,.2); cursor:pointer; }
        .r-card.can-u:hover { border-color:rgba(232,255,71,.5); transform:translateY(-2px); }
        .r-card.unlk  { border-color:rgba(74,222,128,.2); background:rgba(74,222,128,.03); }
        .r-card.lkd   { opacity:.48; }
        .un-btn { border:none; border-radius:8px; padding:7px 14px; font-family:'Syne',sans-serif; font-weight:700; font-size:.74rem; cursor:pointer; transition:all .2s; }
        .un-btn.rdy  { background:#e8ff47; color:#0b0b10; }
        .un-btn.rdy:hover { transform:scale(1.04); }
        .un-btn.nrdy { background:rgba(255,255,255,.06); color:rgba(240,237,232,.3); cursor:default; }
        .lv-row { display:flex; gap:14px; align-items:flex-start; padding:16px; border-radius:15px; background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.07); margin-bottom:9px; }
        .lv-row.cur { border-color:rgba(232,255,71,.3); background:rgba(232,255,71,.04); }
        .h-row { display:flex; align-items:center; gap:11px; padding:11px 0; border-bottom:1px solid rgba(255,255,255,.05); }
        .cat-chip { padding:5px 12px; border-radius:100px; font-size:.72rem; font-weight:600; letter-spacing:.04em; cursor:pointer; border:1px solid rgba(255,255,255,.1); background:transparent; color:rgba(240,237,232,.4); transition:all .18s; font-family:'Syne',sans-serif; white-space:nowrap; }
        .cat-chip.on { background:rgba(232,255,71,.12); color:#e8ff47; border-color:rgba(232,255,71,.3); }
        .cat-chip:hover:not(.on) { border-color:rgba(232,255,71,.25); color:rgba(232,255,71,.7); }
        .pbar { height:7px; background:rgba(255,255,255,.08); border-radius:100px; overflow:hidden; }
        .pbar-f { height:100%; border-radius:100px; transition:width .6s ease; }
      `}</style>

      <div style={{ maxWidth:860, margin:"0 auto", padding:"26px 22px" }}>

        {/* ── Hero card ── */}
        <div style={{ background:"linear-gradient(135deg,rgba(232,255,71,.08) 0%,rgba(124,111,255,.06) 100%)", border:"1px solid rgba(232,255,71,.15)", borderRadius:20, padding:"24px 26px", marginBottom:22, position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:-40, right:-40, width:200, height:200, borderRadius:"50%", background:"rgba(232,255,71,.06)", filter:"blur(50px)", pointerEvents:"none" }} />
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:18, flexWrap:"wrap" }}>
            <div style={{ flex:1 }}>
              {/* Level */}
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                <div style={{ width:46, height:46, borderRadius:13, background:"rgba(232,255,71,.12)", border:"1px solid rgba(232,255,71,.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.45rem" }}>{curLv.emoji}</div>
                <div>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:"rgba(240,237,232,.4)", letterSpacing:".08em", textTransform:"uppercase" }}>Current Level</p>
                  <p style={{ fontWeight:800, fontSize:"1.05rem", color:curLv.color }}>Level {curLv.level} · {curLv.name}</p>
                </div>
              </div>
              {/* Points */}
              <div style={{ display:"flex", alignItems:"baseline", gap:7, marginBottom:5 }}>
                <span style={{ fontWeight:800, fontSize:"2.8rem", letterSpacing:"-.04em", color:"#e8ff47", lineHeight:1 }}>{points}</span>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".95rem", color:"rgba(240,237,232,.4)" }}>pts</span>
              </div>
              {nextLv && <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", color:"rgba(240,237,232,.4)", marginBottom:12 }}>{nextLv.min - points} pts to <span style={{ color:nextLv.color, fontWeight:600 }}>Level {nextLv.level} {nextLv.name}</span></p>}
              {/* Progress bar */}
              <div className="pbar" style={{ marginBottom:5 }}>
                <div className="pbar-f" style={{ width:`${pct}%`, background:`linear-gradient(90deg,${curLv.color},${nextLv?.color || curLv.color})` }} />
              </div>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".66rem", color:"rgba(240,237,232,.3)" }}>Lv {curLv.level}</span>
                {nextLv && <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".66rem", color:"rgba(240,237,232,.3)" }}>Lv {nextLv.level} · {nextLv.min} pts</span>}
              </div>
            </div>

            {/* Stats */}
            <div style={{ display:"flex", flexDirection:"column", gap:8, minWidth:120 }}>
              {[
                { l:"Unlocked", v:`${unlockedCount}/${rewards.length}`, c:"#4ade80" },
                { l:"Level",    v:curLv.level,                           c:curLv.color },
              ].map(s => (
                <div key={s.l} style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:10, padding:"10px 13px" }}>
                  <p style={{ fontWeight:800, fontSize:"1.15rem", color:s.c }}>{s.v}</p>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".66rem", color:"rgba(240,237,232,.35)", marginTop:2 }}>{s.l}</p>
                </div>
              ))}
              {/* Earn pts demo button */}
              <button style={{ background:"rgba(232,255,71,.08)", border:"1px solid rgba(232,255,71,.2)", borderRadius:10, padding:"9px 13px", cursor:"pointer", fontFamily:"'Syne',sans-serif", fontSize:".74rem", fontWeight:700, color:"#e8ff47" }} onClick={() => { setPoints(50); showToast("+50 pts added! 🎯","#e8ff47"); }}>
                + Earn pts
              </button>
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display:"flex", gap:7, marginBottom:20 }}>
          {["rewards","levels","history"].map(t => (
            <button key={t} className={`r-tab ${activeTab===t ? "on":"off"}`} onClick={() => setActiveTab(t)}>
              {t==="rewards" ? "🎁 Rewards" : t==="levels" ? "🏆 Levels" : "📋 History"}
            </button>
          ))}
        </div>

        {/* ── REWARDS TAB ── */}
        {activeTab === "rewards" && (
          <>
            <div style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:4, marginBottom:16 }}>
              {cats.map(c => <button key={c} className={`cat-chip ${activeCat===c ? "on":""}`} onClick={() => setActiveCat(c)}>{c}</button>)}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:11 }}>
              {filtered.map(r => {
                const canU       = !r.unlocked && points >= r.pts;
                const isLkd      = !r.unlocked && points < r.pts;
                const isUnlocking = unlocking === r.id;
                return (
                  <div key={r.id} className={`r-card ${r.unlocked ? "unlk" : canU ? "can-u" : "lkd"}`} onClick={() => canU && handleUnlock(r)}>
                    {isUnlocking && <div style={{ position:"absolute", inset:0, background:"rgba(232,255,71,.08)", borderRadius:15, animation:"shimmer .9s ease" }} />}

                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                      <div style={{ width:40, height:40, borderRadius:10, background:r.unlocked ? "rgba(74,222,128,.12)" : canU ? "rgba(232,255,71,.1)" : "rgba(255,255,255,.05)", border:`1px solid ${r.unlocked ? "rgba(74,222,128,.25)" : canU ? "rgba(232,255,71,.2)" : "rgba(255,255,255,.08)"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem" }}>
                        {isUnlocking ? "⏳" : r.unlocked ? r.icon : isLkd ? "🔒" : r.icon}
                      </div>
                      <span style={{ background:"rgba(255,255,255,.06)", color:"rgba(240,237,232,.4)", borderRadius:100, padding:"2px 8px", fontSize:".64rem", fontWeight:700 }}>Lv {r.level}</span>
                    </div>

                    <p style={{ fontWeight:700, fontSize:".88rem", marginBottom:5, letterSpacing:"-.01em" }}>{r.title}</p>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", color:"rgba(240,237,232,.45)", lineHeight:1.6, marginBottom:11 }}>{r.desc}</p>

                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                      {r.unlocked
                        ? <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"#4ade80", fontWeight:600 }}>✓ Active</span>
                        : <span style={{ background:"rgba(232,255,71,.1)", color:"#e8ff47", border:"1px solid rgba(232,255,71,.2)", borderRadius:100, padding:"2px 8px", fontSize:".66rem", fontWeight:700 }}>{r.pts===0 ? "Free" : `${r.pts} pts`}</span>
                      }
                      {!r.unlocked && (
                        <button className={`un-btn ${canU ? "rdy" : "nrdy"}`} onClick={e => { e.stopPropagation(); handleUnlock(r); }} disabled={!canU || isUnlocking}>
                          {isUnlocking ? "..." : canU ? "Unlock →" : `Need ${r.pts - points}`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ── LEVELS TAB ── */}
        {activeTab === "levels" && LEVELS.map((lv, i) => {
          const isDone = points >= lv.min && (i < LEVELS.length-1 ? points >= LEVELS[i+1].min : true);
          const isCur  = curLv.level === lv.level;
          const locked = points < lv.min;
          return (
            <div key={lv.level} className={`lv-row ${isCur ? "cur" : ""}`} style={{ opacity:locked ? .44 : 1 }}>
              <div style={{ width:48, height:48, borderRadius:13, background:`${lv.color}18`, border:`1px solid ${lv.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.4rem", flexShrink:0 }}>
                {locked ? "🔒" : lv.emoji}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5, flexWrap:"wrap" }}>
                  <p style={{ fontWeight:700, fontSize:".96rem", color:lv.color }}>Level {lv.level} · {lv.name}</p>
                  {isCur  && <span style={{ background:"rgba(232,255,71,.12)", color:"#e8ff47", border:"1px solid rgba(232,255,71,.25)", borderRadius:100, padding:"1px 8px", fontSize:".6rem", fontWeight:700 }}>CURRENT</span>}
                  {isDone && !isCur && <span style={{ background:"rgba(74,222,128,.1)", color:"#4ade80", border:"1px solid rgba(74,222,128,.2)", borderRadius:100, padding:"1px 8px", fontSize:".6rem", fontWeight:700 }}>✓ DONE</span>}
                </div>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.35)", marginBottom:9 }}>
                  {lv.min === 0 ? "Starting level" : `Requires ${lv.min} pts`}
                </p>
                {/* Rewards for this level */}
                <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
                  {rewards.filter(r => r.level === lv.level).map(r => (
                    <div key={r.id} style={{ display:"flex", alignItems:"center", gap:4, background:r.unlocked ? "rgba(74,222,128,.08)" : "rgba(255,255,255,.05)", border:`1px solid ${r.unlocked ? "rgba(74,222,128,.2)" : "rgba(255,255,255,.07)"}`, borderRadius:6, padding:"3px 8px" }}>
                      <span style={{ fontSize:".74rem" }}>{r.icon}</span>
                      <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", color:r.unlocked ? "#4ade80" : "rgba(240,237,232,.5)" }}>{r.title}</span>
                    </div>
                  ))}
                </div>
                {/* Progress bar for current level */}
                {isCur && nextLv && (
                  <div style={{ marginTop:9 }}>
                    <div className="pbar" style={{ height:4 }}>
                      <div className="pbar-f" style={{ width:`${pct}%`, background:lv.color }} />
                    </div>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".64rem", color:"rgba(240,237,232,.3)", marginTop:4 }}>{points} / {nextLv.min} pts</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* ── HISTORY TAB ── */}
        {activeTab === "history" && (
          <>
            <div style={{ background:"rgba(255,255,255,.03)", border:"1px solid rgba(255,255,255,.07)", borderRadius:15, padding:"5px 17px", marginBottom:16 }}>
              {history.map((h, i) => (
                <div key={i} className="h-row" style={{ borderBottom:i===history.length-1 ? "none" : undefined }}>
                  <div style={{ width:34, height:34, borderRadius:8, background:"rgba(232,255,71,.08)", border:"1px solid rgba(232,255,71,.14)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:".9rem", flexShrink:0 }}>{h.icon}</div>
                  <div style={{ flex:1 }}>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", fontWeight:500 }}>{h.action}</p>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", color:"rgba(240,237,232,.3)", marginTop:2 }}>{h.time}</p>
                  </div>
                  <span style={{ fontWeight:800, fontSize:".88rem", color:"#e8ff47" }}>+{h.pts}</span>
                </div>
              ))}
            </div>

            {/* Ways to earn */}
            <div style={{ background:"rgba(255,255,255,.03)", border:"1px solid rgba(255,255,255,.07)", borderRadius:15, padding:"19px" }}>
              <p style={{ fontWeight:700, marginBottom:13, fontSize:".86rem" }}>💡 Ways to earn more</p>
              {[
                { a:"Play trivia",        p:"5–15 pts", i:"🧠" },
                { a:"Word association",   p:"5–12 pts", i:"🔤" },
                { a:"New match",          p:"10 pts",   i:"🎯" },
                { a:"Daily login",        p:"5 pts",    i:"📅" },
                { a:"Complete profile",   p:"15 pts",   i:"✦"  },
              ].map(e => (
                <div key={e.a} style={{ display:"flex", alignItems:"center", gap:9, marginBottom:10 }}>
                  <span style={{ fontSize:".9rem", width:20 }}>{e.i}</span>
                  <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.55)", flex:1 }}>{e.a}</span>
                  <span style={{ background:"rgba(232,255,71,.1)", color:"#e8ff47", border:"1px solid rgba(232,255,71,.2)", borderRadius:100, padding:"2px 8px", fontSize:".66rem", fontWeight:700 }}>{e.p}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Rewards;
