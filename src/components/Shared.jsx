// src/components/Shared.jsx
// Small reusable components used across multiple screens

import React from 'react';

export const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0b0b10; color: #f0ede8; font-family: 'Syne', sans-serif; }
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
    input, textarea, select { font-family: 'DM Sans', sans-serif; }
    button { font-family: 'Syne', sans-serif; }

    .btn-primary { background: #e8ff47; color: #0b0b10; border: none; padding: 13px 28px; font-family: 'Syne', sans-serif; font-weight: 700; font-size: .9rem; letter-spacing: .04em; cursor: pointer; border-radius: 12px; transition: transform .2s, box-shadow .2s; }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 24px rgba(232,255,71,.35); }
    .btn-primary:disabled { opacity: .35; transform: none; box-shadow: none; cursor: default; }

    .btn-ghost { background: rgba(255,255,255,.05); color: rgba(240,237,232,.6); border: 1px solid rgba(255,255,255,.1); padding: 11px 22px; font-family: 'Syne', sans-serif; font-weight: 600; font-size: .85rem; cursor: pointer; border-radius: 12px; transition: all .2s; }
    .btn-ghost:hover { border-color: rgba(255,255,255,.25); color: #f0ede8; }

    .input-field { width: 100%; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.1); border-radius: 12px; padding: 13px 16px; color: #f0ede8; font-family: 'DM Sans', sans-serif; font-size: .9rem; outline: none; transition: border-color .2s; appearance: none; }
    .input-field:focus { border-color: #e8ff47; background: rgba(232,255,71,.03); }
    .input-field::placeholder { color: rgba(240,237,232,.28); }
    .input-field option { background: #16161f; }

    .input-label { display: block; font-size: .74rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: rgba(240,237,232,.4); margin-bottom: 7px; font-family: 'Syne', sans-serif; }
    .error-msg { font-family: 'DM Sans', sans-serif; font-size: .74rem; color: #ff6b6b; margin-top: 5px; display: block; }

    .badge { display: inline-block; background: rgba(232,255,71,.1); color: #e8ff47; border: 1px solid rgba(232,255,71,.25); border-radius: 100px; padding: 4px 13px; font-size: .7rem; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; }

    .interest-tag { padding: 8px 16px; border-radius: 100px; font-size: .78rem; font-weight: 600; cursor: pointer; transition: all .18s; border: 1px solid rgba(240,237,232,.12); background: rgba(240,237,232,.04); color: rgba(240,237,232,.55); font-family: 'Syne', sans-serif; }
    .interest-tag.active { background: #e8ff47; color: #0b0b10; border-color: #e8ff47; }
    .interest-tag:hover:not(.active) { border-color: rgba(232,255,71,.4); color: #e8ff47; }

    .nav-icon-btn { width: 46px; height: 46px; border-radius: 13px; border: none; background: transparent; color: rgba(240,237,232,.35); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; transition: all .2s; }
    .nav-icon-btn:hover { background: rgba(255,255,255,.06); color: #f0ede8; }
    .nav-icon-btn.active { background: rgba(232,255,71,.12); color: #e8ff47; }

    .glow-orb { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; }

    @keyframes popIn { from { transform: scale(.85); opacity: 0; } to { transform: scale(1); opacity: 1; } }
    @keyframes slideUp { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
    @keyframes typingPulse { 0%, 100% { transform: translateY(0); opacity: .4; } 50% { transform: translateY(-5px); opacity: 1; } }
    @keyframes shimmer { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
  `}</style>
);

// ── Logo ──────────────────────────────────────────────────────────────────────
export const Logo = ({ onClick }) => (
  <div style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer" }} onClick={onClick}>
    <div style={{ width:28, height:28, background:"#e8ff47", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <span style={{ fontSize:".85rem" }}>✦</span>
    </div>
    <span style={{ fontWeight:800, fontSize:"1rem", letterSpacing:"-.02em", fontFamily:"'Syne',sans-serif" }}>Sparq</span>
  </div>
);

// ── Toast notification ────────────────────────────────────────────────────────
export const Toast = ({ msg, color = "#e8ff47" }) => (
  <div style={{ position:"fixed", top:20, left:"50%", transform:"translateX(-50%)", background:"rgba(14,14,20,.97)", border:"1px solid rgba(255,255,255,.12)", borderRadius:100, padding:"10px 22px", fontFamily:"'Syne',sans-serif", fontSize:".82rem", fontWeight:600, color, zIndex:9999, backdropFilter:"blur(20px)", animation:"slideUp .25s ease", whiteSpace:"nowrap", pointerEvents:"none" }}>
    {msg}
  </div>
);

// ── Sidebar navigation ────────────────────────────────────────────────────────
export const Sidebar = ({ active, setScreen, points, unread, notifCount, onAvatarClick }) => {
  const nav = [
    { id:"dashboard",     icon:"⊞", label:"Browse"       },
    { id:"chat",          icon:"✉", label:"Messages"      },
    { id:"games",         icon:"🎮", label:"Games"         },
    { id:"rewards",       icon:"⚡", label:"Rewards"       },
    { id:"notifications", icon:"🔔", label:"Notifications" },
  ];

  return (
    <aside style={{ width:68, height:"100vh", position:"fixed", left:0, top:0, borderRight:"1px solid rgba(255,255,255,.06)", display:"flex", flexDirection:"column", alignItems:"center", padding:"16px 0", gap:5, zIndex:50, background:"#0b0b10" }}>
      <Logo onClick={() => setScreen("landing")} />
      <div style={{ height:16 }} />

      {nav.map(n => (
        <div key={n.id} style={{ position:"relative" }}>
          <button className={`nav-icon-btn ${active === n.id ? "active" : ""}`} onClick={() => setScreen(n.id)} title={n.label}>
            {n.icon}
          </button>
          {n.id === "chat" && unread > 0 && (
            <div style={{ position:"absolute", top:2, right:2, width:15, height:15, background:"#ff6482", borderRadius:"50%", fontSize:".58rem", fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff" }}>
              {unread}
            </div>
          )}
          {n.id === "notifications" && notifCount > 0 && (
            <div style={{ position:"absolute", top:2, right:2, width:15, height:15, background:"#e8ff47", borderRadius:"50%", fontSize:".58rem", fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", color:"#0b0b10" }}>
              {notifCount}
            </div>
          )}
        </div>
      ))}

      <div style={{ flex:1 }} />

      {/* Points badge */}
      <div style={{ background:"rgba(232,255,71,.1)", border:"1px solid rgba(232,255,71,.2)", borderRadius:9, padding:"6px 0", textAlign:"center", width:44, cursor:"pointer", marginBottom:6 }} onClick={() => setScreen("rewards")}>
        <p style={{ fontSize:".68rem", fontWeight:800, color:"#e8ff47", fontFamily:"'Syne',sans-serif" }}>{points}</p>
        <p style={{ fontSize:".52rem", color:"rgba(232,255,71,.6)", fontFamily:"'DM Sans',sans-serif" }}>pts</p>
      </div>

      {/* Avatar */}
      <div style={{ width:34, height:34, borderRadius:"50%", background:"linear-gradient(135deg,#e8ff47,#c8df27)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:".9rem", cursor:"pointer" }} onClick={onAvatarClick}>
        😊
      </div>
    </aside>
  );
};
