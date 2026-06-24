// src/components/Notifications.jsx
import React, { useState } from 'react';
import { Toast } from './Shared';

// ── Initial notification data ─────────────────────────────────────────────────
const INITIAL_NOTIFICATIONS = [
  {
    id:1, type:"match",       read:false, time:"2m ago",
    title:"It's a match! 🎉",
    body:"You and Amara both liked each other.",
    emoji:"🎨", bg:"#1a0f2e", action:"chat", actionLabel:"Say hello →",
    matchId:1,
  },
  {
    id:2, type:"like",        read:false, time:"15m ago",
    title:"Someone liked you ❤️",
    body:"A new person liked your profile. Like them back to match!",
    emoji:"👀", bg:"#1f0a0a", action:"browse", actionLabel:"See who →",
  },
  {
    id:3, type:"game_invite", read:false, time:"1h ago",
    title:"Game invite from Kofi ⚡",
    body:"Kofi challenged you to a Word Association game.",
    emoji:"🎮", bg:"#0f2010", action:"games", actionLabel:"Accept challenge →",
    matchId:2,
  },
  {
    id:4, type:"match",       read:true,  time:"3h ago",
    title:"It's a match! 🎉",
    body:"You and Sofia both liked each other.",
    emoji:"🎵", bg:"#1f0f1a", action:"chat", actionLabel:"Start chatting →",
    matchId:3,
  },
  {
    id:5, type:"like",        read:true,  time:"5h ago",
    title:"3 people liked you ❤️",
    body:"Your profile is getting attention today.",
    emoji:"🔥", bg:"#1f1000", action:"browse", actionLabel:"Browse matches →",
  },
  {
    id:6, type:"game_result", read:true,  time:"Yesterday",
    title:"Game result 🏆",
    body:"You won the trivia game against Amara! +20 pts earned.",
    emoji:"🏆", bg:"#0f1a0f", action:"rewards", actionLabel:"View rewards →",
  },
  {
    id:7, type:"points",      read:true,  time:"Yesterday",
    title:"Points milestone ⚡",
    body:"You've reached 300 points! New features are unlocking.",
    emoji:"⚡", bg:"#1a1500", action:"rewards", actionLabel:"See what's unlocked →",
  },
  {
    id:8, type:"like",        read:true,  time:"2 days ago",
    title:"New like ❤️",
    body:"Someone new liked your profile.",
    emoji:"💫", bg:"#0f0f1f", action:"browse", actionLabel:"View profile →",
  },
];

// ── Notification type config ──────────────────────────────────────────────────
const TYPE_CONFIG = {
  match:       { color:"#e8ff47", bg:"rgba(232,255,71,.1)",  border:"rgba(232,255,71,.2)",  label:"Match"       },
  like:        { color:"#ff6482", bg:"rgba(255,100,130,.1)", border:"rgba(255,100,130,.2)", label:"Like"        },
  game_invite: { color:"#c4b9ff", bg:"rgba(196,185,255,.1)", border:"rgba(196,185,255,.2)", label:"Game Invite" },
  game_result: { color:"#4ade80", bg:"rgba(74,222,128,.1)",  border:"rgba(74,222,128,.2)",  label:"Game Result" },
  points:      { color:"#ffa94d", bg:"rgba(255,169,77,.1)",  border:"rgba(255,169,77,.2)",  label:"Points"      },
};

// ── Main component ────────────────────────────────────────────────────────────
const Notifications = ({ setScreen, setActiveChat }) => {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [filter,        setFilter]        = useState("all");
  const [toast,         setToast]         = useState(null);

  const showToast = (msg, color = "#e8ff47") => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2200);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = id =>
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read:true } : n));

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read:true })));
    showToast("All notifications marked as read");
  };

  const deleteNotif = (e, id) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
    showToast("Notification removed", "rgba(240,237,232,.5)");
  };

  const handleAction = n => {
    markRead(n.id);
    setScreen(n.action === "chat" ? "chat" : n.action === "games" ? "games" : n.action === "rewards" ? "rewards" : "dashboard");
  };

  const filters = [
    { id:"all",         label:"All",         count: notifications.length },
    { id:"unread",      label:"Unread",      count: notifications.filter(n => !n.read).length },
    { id:"match",       label:"Matches",     count: notifications.filter(n => n.type==="match").length },
    { id:"like",        label:"Likes",       count: notifications.filter(n => n.type==="like").length },
    { id:"game_invite", label:"Games",       count: notifications.filter(n => n.type==="game_invite" || n.type==="game_result").length },
  ];

  const visible = notifications.filter(n => {
    if (filter === "all")         return true;
    if (filter === "unread")      return !n.read;
    if (filter === "game_invite") return n.type === "game_invite" || n.type === "game_result";
    return n.type === filter;
  });

  return (
    <div style={{ marginLeft:68, minHeight:"100vh", background:"#0b0b10", fontFamily:"'Syne',sans-serif", color:"#f0ede8" }}>
      {toast && <Toast msg={toast.msg} color={toast.color} />}
      <style>{`
        .n-filter { padding:7px 15px; border-radius:100px; font-size:.74rem; font-weight:600; cursor:pointer; border:1px solid rgba(255,255,255,.1); background:transparent; color:rgba(240,237,232,.45); transition:all .18s; font-family:'Syne',sans-serif; white-space:nowrap; display:flex; align-items:center; gap:6px; }
        .n-filter.on  { background:#e8ff47; color:#0b0b10; border-color:#e8ff47; }
        .n-filter:hover:not(.on) { border-color:rgba(232,255,71,.35); color:#e8ff47; }
        .n-count { font-size:.62rem; font-weight:800; padding:1px 6px; border-radius:100px; }
        .n-filter.on .n-count { background:rgba(0,0,0,.2); color:#0b0b10; }
        .n-filter:not(.on) .n-count { background:rgba(255,255,255,.1); color:rgba(240,237,232,.6); }

        .notif-card { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.07); border-radius:16px; padding:18px; cursor:pointer; transition:all .22s; position:relative; overflow:hidden; display:flex; gap:14px; align-items:flex-start; margin-bottom:10px; }
        .notif-card:hover { border-color:rgba(255,255,255,.14); transform:translateY(-1px); }
        .notif-card.unread { background:rgba(255,255,255,.06); border-color:rgba(255,255,255,.1); }
        .notif-card.unread::before { content:''; position:absolute; left:0; top:0; bottom:0; width:3px; border-radius:3px 0 0 3px; }

        .notif-card[data-type="match"]::before       { background:#e8ff47; }
        .notif-card[data-type="like"]::before        { background:#ff6482; }
        .notif-card[data-type="game_invite"]::before { background:#c4b9ff; }
        .notif-card[data-type="game_result"]::before { background:#4ade80; }
        .notif-card[data-type="points"]::before      { background:#ffa94d; }

        .notif-emoji { width:46px; height:46px; border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:1.35rem; flex-shrink:0; }

        .action-btn { border:none; border-radius:8px; padding:7px 14px; font-family:'Syne',sans-serif; font-weight:700; font-size:.74rem; cursor:pointer; transition:all .2s; margin-top:10px; }

        .delete-btn { position:absolute; top:12px; right:12px; width:26px; height:26px; border-radius:50%; border:none; background:rgba(255,255,255,.06); color:rgba(240,237,232,.35); cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:.75rem; transition:all .18s; opacity:0; }
        .notif-card:hover .delete-btn { opacity:1; }
        .delete-btn:hover { background:rgba(255,107,107,.2); color:#ff6b6b; }

        .unread-dot { width:8px; height:8px; border-radius:50%; background:#e8ff47; flex-shrink:0; margin-top:6px; }

        .empty-state { text-align:center; padding:80px 24px; }
        @keyframes bellShake { 0%,100%{transform:rotate(0)} 20%{transform:rotate(-15deg)} 40%{transform:rotate(15deg)} 60%{transform:rotate(-8deg)} 80%{transform:rotate(8deg)} }
        .bell-icon { animation:bellShake 2s ease-in-out infinite; display:inline-block; font-size:2.5rem; margin-bottom:14px; }
      `}</style>

      <div style={{ maxWidth:680, margin:"0 auto", padding:"28px 22px" }}>

        {/* ── Header ── */}
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24, flexWrap:"wrap", gap:12 }}>
          <div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.35)", marginBottom:4, letterSpacing:".07em", textTransform:"uppercase" }}>Activity</p>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <h1 style={{ fontSize:"1.9rem", fontWeight:800, letterSpacing:"-.03em" }}>Notifications</h1>
              {unreadCount > 0 && (
                <span style={{ background:"#e8ff47", color:"#0b0b10", borderRadius:100, padding:"3px 11px", fontSize:".72rem", fontWeight:800 }}>
                  {unreadCount} new
                </span>
              )}
            </div>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} style={{ background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,255,255,.1)", borderRadius:10, padding:"9px 16px", cursor:"pointer", color:"rgba(240,237,232,.6)", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".78rem", transition:"all .2s" }} onMouseEnter={e => e.currentTarget.style.color="#f0ede8"} onMouseLeave={e => e.currentTarget.style.color="rgba(240,237,232,.6)"}>
              Mark all as read
            </button>
          )}
        </div>

        {/* ── Filters ── */}
        <div style={{ display:"flex", gap:7, overflowX:"auto", paddingBottom:4, marginBottom:22 }}>
          {filters.map(f => (
            <button key={f.id} className={`n-filter ${filter===f.id ? "on":""}`} onClick={() => setFilter(f.id)}>
              {f.label}
              <span className="n-count">{f.count}</span>
            </button>
          ))}
        </div>

        {/* ── Notification list ── */}
        {visible.length === 0 ? (
          <div className="empty-state">
            <div className="bell-icon">🔔</div>
            <p style={{ fontWeight:700, fontSize:"1.1rem", marginBottom:8 }}>All caught up!</p>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".86rem", color:"rgba(240,237,232,.4)", lineHeight:1.6 }}>
              No {filter !== "all" ? filters.find(f=>f.id===filter)?.label.toLowerCase() : ""} notifications right now.<br/>Go make some matches!
            </p>
            <button className="btn-primary" style={{ marginTop:22 }} onClick={() => setScreen("dashboard")}>
              Browse matches →
            </button>
          </div>
        ) : (
          visible.map(n => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.like;
            return (
              <div
                key={n.id}
                className={`notif-card ${!n.read ? "unread" : ""}`}
                data-type={n.type}
                onClick={() => handleAction(n)}
              >
                {/* Delete button */}
                <button className="delete-btn" onClick={e => deleteNotif(e, n.id)}>✕</button>

                {/* Emoji icon */}
                <div className="notif-emoji" style={{ background:cfg.bg, border:`1px solid ${cfg.border}` }}>
                  {n.emoji}
                </div>

                <div style={{ flex:1, minWidth:0 }}>
                  {/* Top row */}
                  <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:8, marginBottom:4 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:2 }}>
                        <p style={{ fontWeight:700, fontSize:".88rem" }}>{n.title}</p>
                        <span style={{ background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.border}`, borderRadius:100, padding:"1px 8px", fontSize:".62rem", fontWeight:700, letterSpacing:".05em", textTransform:"uppercase" }}>
                          {cfg.label}
                        </span>
                      </div>
                      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", color:"rgba(240,237,232,.55)", lineHeight:1.55 }}>{n.body}</p>
                    </div>
                    {/* Unread dot + time */}
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:6, flexShrink:0 }}>
                      {!n.read && <div className="unread-dot" />}
                      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", color:"rgba(240,237,232,.3)", whiteSpace:"nowrap" }}>{n.time}</p>
                    </div>
                  </div>

                  {/* Action button */}
                  <button
                    className="action-btn"
                    style={{ background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.border}` }}
                    onClick={e => { e.stopPropagation(); handleAction(n); }}
                  >
                    {n.actionLabel}
                  </button>
                </div>
              </div>
            );
          })
        )}

        {/* ── Settings link ── */}
        {visible.length > 0 && (
          <div style={{ textAlign:"center", marginTop:24 }}>
            <button style={{ background:"none", border:"none", color:"rgba(240,237,232,.3)", fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", cursor:"pointer", transition:"color .2s" }} onClick={() => setScreen("profile")} onMouseEnter={e => e.target.style.color="#e8ff47"} onMouseLeave={e => e.target.style.color="rgba(240,237,232,.3)"}>
              Manage notification settings →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
