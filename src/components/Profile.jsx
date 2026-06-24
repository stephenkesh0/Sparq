// src/components/Profile.jsx
import React, { useState, useRef } from 'react';
import { Toast } from './Shared';
import { INTERESTS_LIST, LEVELS } from '../data/appData';

const Profile = ({ setScreen, user, points, setUser }) => {
  const [editing,    setEditing]    = useState(false);
  const [toast,      setToast]      = useState(null);
  const [activeTab,  setActiveTab]  = useState("profile"); // profile | activity | settings
  const fileRef = useRef(null);

  // Editable fields
  const [form, setForm] = useState({
    name:     user?.name     || "You",
    bio:      user?.bio      || "",
    location: user?.location || "",
    age:      user?.age      || "",
    gender:   user?.gender   || "",
    interests: user?.interests || ["Music","Art","Travel"],
    avatar:   user?.avatar   || null,
  });
  const [preview, setPreview] = useState(user?.avatar || null);

  const showToast = (msg, color = "#e8ff47") => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2500);
  };

  const curLv  = LEVELS.slice().reverse().find(l => points >= l.min) || LEVELS[0];
  const nextLv = LEVELS.find(l => l.min > points);
  const pct    = nextLv ? Math.min(100, ((points - curLv.min) / (nextLv.min - curLv.min)) * 100) : 100;

  const toggleInterest = item =>
    setForm(f => ({
      ...f,
      interests: f.interests.includes(item)
        ? f.interests.filter(i => i !== item)
        : [...f.interests, item],
    }));

  const handleFileChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast("Image must be under 5MB", "#ff6b6b"); return; }
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!form.name.trim()) { showToast("Name can't be empty", "#ff6b6b"); return; }
    setUser({ ...user, ...form, avatar: preview });
    setEditing(false);
    showToast("✓ Profile saved!");
  };

  const handleCancel = () => {
    setForm({
      name:      user?.name      || "You",
      bio:       user?.bio       || "",
      location:  user?.location  || "",
      age:       user?.age       || "",
      gender:    user?.gender    || "",
      interests: user?.interests || ["Music","Art","Travel"],
      avatar:    user?.avatar    || null,
    });
    setPreview(user?.avatar || null);
    setEditing(false);
  };

  const stats = [
    { label:"Matches",   value:8   },
    { label:"Games",     value:12  },
    { label:"Liked by",  value:24  },
  ];

  const activity = [
    { text:"Matched with Amara",               time:"2h ago",     icon:"🎉", color:"#e8ff47" },
    { text:"Won trivia vs Kofi",                time:"5h ago",     icon:"🏆", color:"#ffa94d" },
    { text:"Liked by 3 new people",             time:"Today",      icon:"❤️", color:"#ff6482" },
    { text:"Word association with Sofia",       time:"Yesterday",  icon:"🔤", color:"#c4b9ff" },
    { text:"Profile viewed 12 times this week", time:"This week",  icon:"👀", color:"#4ade80" },
  ];

  return (
    <div style={{ marginLeft:68, minHeight:"100vh", background:"#0b0b10", fontFamily:"'Syne',sans-serif", color:"#f0ede8" }}>
      {toast && <Toast msg={toast.msg} color={toast.color} />}
      <style>{`
        .p-tab { padding:9px 20px; border-radius:100px; border:none; font-family:'Syne',sans-serif; font-weight:600; font-size:.8rem; cursor:pointer; transition:all .2s; }
        .p-tab.on  { background:#e8ff47; color:#0b0b10; }
        .p-tab.off { background:rgba(255,255,255,.05); color:rgba(240,237,232,.45); }
        .p-tab.off:hover { background:rgba(255,255,255,.09); color:#f0ede8; }
        .p-input { width:100%; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); border-radius:12px; padding:12px 15px; color:#f0ede8; font-family:'DM Sans',sans-serif; font-size:.9rem; outline:none; transition:border-color .2s; }
        .p-input:focus { border-color:#e8ff47; }
        .p-input::placeholder { color:rgba(240,237,232,.28); }
        .p-input option { background:#16161f; }
        .p-label { display:block; font-size:.72rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:rgba(240,237,232,.4); margin-bottom:6px; font-family:'Syne',sans-serif; }
        .p-card { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:18px; padding:22px; }
        .avatar-ring { width:100px; height:100px; border-radius:50%; border:3px solid #e8ff47; display:flex; align-items:center; justify-content:center; font-size:2.8rem; background:linear-gradient(135deg,#1a1a2e,#16213e); cursor:pointer; position:relative; overflow:hidden; transition:opacity .2s; flex-shrink:0; }
        .avatar-ring:hover .avatar-overlay { opacity:1; }
        .avatar-overlay { position:absolute; inset:0; background:rgba(0,0,0,.55); display:flex; align-items:center; justify-content:center; opacity:0; transition:opacity .2s; border-radius:50%; font-size:.72rem; font-weight:700; color:#e8ff47; font-family:'Syne',sans-serif; text-align:center; }
        .stat-box { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.07); border-radius:14px; padding:16px; text-align:center; flex:1; }
        .interest-tag { padding:7px 14px; border-radius:100px; font-size:.76rem; font-weight:600; cursor:pointer; transition:all .18s; border:1px solid rgba(240,237,232,.12); background:rgba(240,237,232,.04); color:rgba(240,237,232,.55); font-family:'Syne',sans-serif; }
        .interest-tag.active { background:#e8ff47; color:#0b0b10; border-color:#e8ff47; }
        .interest-tag:hover:not(.active) { border-color:rgba(232,255,71,.4); color:#e8ff47; }
        .setting-row { display:flex; align-items:center; justify-content:space-between; padding:14px 0; border-bottom:1px solid rgba(255,255,255,.06); }
        .toggle { width:44px; height:24px; border-radius:100px; border:none; cursor:pointer; position:relative; transition:background .2s; }
        .toggle-knob { width:18px; height:18px; border-radius:50%; background:#fff; position:absolute; top:3px; transition:left .2s; }
        .activity-row { display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid rgba(255,255,255,.05); }
        .pbar { height:6px; background:rgba(255,255,255,.08); border-radius:100px; overflow:hidden; margin-top:8px; }
        .pbar-f { height:100%; border-radius:100px; transition:width .6s ease; }
      `}</style>

      <div style={{ maxWidth:720, margin:"0 auto", padding:"28px 22px" }}>

        {/* ── Top bar ── */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28 }}>
          <div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.35)", marginBottom:4, letterSpacing:".07em", textTransform:"uppercase" }}>Account</p>
            <h1 style={{ fontSize:"1.9rem", fontWeight:800, letterSpacing:"-.03em" }}>My Profile</h1>
          </div>
          <div style={{ display:"flex", gap:9 }}>
            {editing ? (
              <>
                <button className="btn-ghost" style={{ padding:"9px 18px", fontSize:".8rem" }} onClick={handleCancel}>Cancel</button>
                <button className="btn-primary" style={{ padding:"10px 22px", fontSize:".8rem" }} onClick={handleSave}>Save changes</button>
              </>
            ) : (
              <button className="btn-primary" style={{ padding:"10px 22px", fontSize:".85rem" }} onClick={() => setEditing(true)}>
                ✎ Edit profile
              </button>
            )}
          </div>
        </div>

        {/* ── Avatar + level strip ── */}
        <div className="p-card" style={{ marginBottom:16, display:"flex", alignItems:"center", gap:22, flexWrap:"wrap" }}>
          {/* Avatar */}
          <div className="avatar-ring" onClick={() => editing && fileRef.current?.click()}>
            {preview
              ? <img src={preview} alt="avatar" style={{ width:"100%", height:"100%", objectFit:"cover", borderRadius:"50%" }} />
              : <span>😊</span>
            }
            {editing && <div className="avatar-overlay">📷<br/>Change</div>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleFileChange} />
          {!editing && (
            <button onClick={() => setScreen("photos")} style={{ position:"absolute", bottom:8, left:8, background:"rgba(232,255,71,.12)", border:"1px solid rgba(232,255,71,.3)", borderRadius:8, padding:"5px 11px", cursor:"pointer", color:"#e8ff47", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".68rem", transition:"all .2s" }}>
              📷 Edit photos
            </button>
          )}

          {/* Name + level */}
          <div style={{ flex:1, minWidth:180 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4, flexWrap:"wrap" }}>
              <h2 style={{ fontSize:"1.5rem", fontWeight:800, letterSpacing:"-.02em" }}>{form.name}</h2>
              <span style={{ background:`${curLv.color}18`, color:curLv.color, border:`1px solid ${curLv.color}44`, borderRadius:100, padding:"3px 11px", fontSize:".7rem", fontWeight:700 }}>
                {curLv.emoji} {curLv.name}
              </span>
            </div>
            {form.location && <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", color:"rgba(240,237,232,.45)", marginBottom:10 }}>📍 {form.location}</p>}

            {/* Points + progress */}
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
              <span style={{ fontWeight:800, fontSize:"1.1rem", color:"#e8ff47" }}>{points} pts</span>
              {nextLv && <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.35)" }}>{nextLv.min - points} to Level {nextLv.level}</span>}
            </div>
            <div className="pbar">
              <div className="pbar-f" style={{ width:`${pct}%`, background:`linear-gradient(90deg,${curLv.color},${nextLv?.color || curLv.color})` }} />
            </div>
          </div>

          {/* Stats */}
          <div style={{ display:"flex", gap:9 }}>
            {stats.map(s => (
              <div key={s.label} className="stat-box">
                <p style={{ fontWeight:800, fontSize:"1.3rem" }}>{s.value}</p>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".66rem", color:"rgba(240,237,232,.4)", marginTop:2 }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display:"flex", gap:7, marginBottom:20 }}>
          {["profile","activity","settings"].map(t => (
            <button key={t} className={`p-tab ${activeTab===t ? "on":"off"}`} onClick={() => setActiveTab(t)}>
              {t==="profile" ? "👤 Profile" : t==="activity" ? "📊 Activity" : "⚙️ Settings"}
            </button>
          ))}
        </div>

        {/* ═══════════════════════════════════
            PROFILE TAB
        ═══════════════════════════════════ */}
        {activeTab === "profile" && (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

            {/* Basic info */}
            <div className="p-card">
              <p style={{ fontWeight:700, fontSize:".9rem", marginBottom:16 }}>Basic info</p>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

                <div>
                  <label className="p-label">Display name</label>
                  {editing
                    ? <input className="p-input" value={form.name} onChange={e => setForm(f => ({ ...f, name:e.target.value }))} placeholder="Your name" />
                    : <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".9rem", color: form.name ? "#f0ede8":"rgba(240,237,232,.3)" }}>{form.name || "Add your name"}</p>
                  }
                </div>

                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                  <div>
                    <label className="p-label">Age</label>
                    {editing
                      ? <input className="p-input" type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age:e.target.value }))} placeholder="e.g. 25" min={18} max={99} />
                      : <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".9rem", color:form.age ? "#f0ede8":"rgba(240,237,232,.3)" }}>{form.age || "Add age"}</p>
                    }
                  </div>
                  <div>
                    <label className="p-label">Gender</label>
                    {editing
                      ? (
                        <select className="p-input" value={form.gender} onChange={e => setForm(f => ({ ...f, gender:e.target.value }))}>
                          <option value="">Select...</option>
                          <option>Male</option>
                          <option>Female</option>
                          <option>Non-binary</option>
                          <option>Other</option>
                          <option>Prefer not to say</option>
                        </select>
                      )
                      : <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".9rem", color:form.gender ? "#f0ede8":"rgba(240,237,232,.3)" }}>{form.gender || "Add gender"}</p>
                    }
                  </div>
                </div>

                <div>
                  <label className="p-label">Location</label>
                  {editing
                    ? <input className="p-input" value={form.location} onChange={e => setForm(f => ({ ...f, location:e.target.value }))} placeholder="e.g. Lagos, Nigeria" />
                    : <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".9rem", color:form.location ? "#f0ede8":"rgba(240,237,232,.3)" }}>{form.location || "Add your location"}</p>
                  }
                </div>

                <div>
                  <label className="p-label">Bio</label>
                  {editing
                    ? (
                      <div>
                        <textarea className="p-input" value={form.bio} onChange={e => setForm(f => ({ ...f, bio:e.target.value }))} placeholder="Tell people a bit about yourself..." rows={3} style={{ resize:"vertical", lineHeight:1.5, maxHeight:140 }} maxLength={200} />
                        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", color:"rgba(240,237,232,.3)", marginTop:4, textAlign:"right" }}>{form.bio.length}/200</p>
                      </div>
                    )
                    : <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".9rem", lineHeight:1.65, color:form.bio ? "#f0ede8":"rgba(240,237,232,.3)" }}>{form.bio || "Add a bio to tell people about yourself"}</p>
                  }
                </div>
              </div>
            </div>

            {/* Interests */}
            <div className="p-card">
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
                <p style={{ fontWeight:700, fontSize:".9rem" }}>Interests</p>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", color:"rgba(240,237,232,.4)" }}>{form.interests.length} selected</span>
              </div>
              {editing
                ? (
                  <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                    {INTERESTS_LIST.map(item => (
                      <button key={item} className={`interest-tag ${form.interests.includes(item) ? "active":""}`} onClick={() => toggleInterest(item)}>
                        {item}
                      </button>
                    ))}
                  </div>
                )
                : (
                  <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                    {form.interests.length > 0
                      ? form.interests.map(i => (
                          <span key={i} style={{ padding:"7px 14px", borderRadius:100, fontSize:".76rem", fontWeight:600, background:"rgba(232,255,71,.1)", color:"#e8ff47", border:"1px solid rgba(232,255,71,.2)" }}>{i}</span>
                        ))
                      : <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".88rem", color:"rgba(240,237,232,.3)" }}>No interests added yet</p>
                    }
                  </div>
                )
              }
            </div>

            {/* Profile strength */}
            {!editing && (
              <div className="p-card">
                <p style={{ fontWeight:700, fontSize:".9rem", marginBottom:14 }}>Profile strength</p>
                {[
                  { label:"Display name",  done:!!form.name,                 pts:"+5 pts"  },
                  { label:"Bio",           done:form.bio.length > 20,        pts:"+10 pts" },
                  { label:"Location",      done:!!form.location,             pts:"+5 pts"  },
                  { label:"Photo",         done:!!preview,                   pts:"+15 pts" },
                  { label:"3+ interests",  done:form.interests.length >= 3,  pts:"+10 pts" },
                ].map(s => (
                  <div key={s.label} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
                    <div style={{ width:22, height:22, borderRadius:"50%", background:s.done ? "rgba(74,222,128,.15)":"rgba(255,255,255,.06)", border:`1px solid ${s.done ? "#4ade80":"rgba(255,255,255,.1)"}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      {s.done && <span style={{ fontSize:".65rem", color:"#4ade80" }}>✓</span>}
                    </div>
                    <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".83rem", color:s.done ? "#f0ede8":"rgba(240,237,232,.45)", flex:1 }}>{s.label}</span>
                    {!s.done && <span style={{ background:"rgba(232,255,71,.1)", color:"#e8ff47", border:"1px solid rgba(232,255,71,.2)", borderRadius:100, padding:"2px 8px", fontSize:".66rem", fontWeight:700 }}>{s.pts}</span>}
                    {s.done  && <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"#4ade80" }}>Done</span>}
                  </div>
                ))}
                <div style={{ marginTop:8 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", color:"rgba(240,237,232,.4)" }}>Profile completeness</span>
                    <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", fontWeight:700, color:"#e8ff47" }}>
                      {Math.round([!!form.name, form.bio.length>20, !!form.location, !!preview, form.interests.length>=3].filter(Boolean).length / 5 * 100)}%
                    </span>
                  </div>
                  <div className="pbar">
                    <div className="pbar-f" style={{ width:`${[!!form.name, form.bio.length>20, !!form.location, !!preview, form.interests.length>=3].filter(Boolean).length / 5 * 100}%`, background:"#e8ff47" }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════
            ACTIVITY TAB
        ═══════════════════════════════════ */}
        {activeTab === "activity" && (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div className="p-card">
              <p style={{ fontWeight:700, fontSize:".9rem", marginBottom:4 }}>Recent activity</p>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", color:"rgba(240,237,232,.4)", marginBottom:16 }}>What's been happening on your Sparq</p>
              {activity.map((a, i) => (
                <div key={i} className="activity-row" style={{ borderBottom:i===activity.length-1 ? "none":undefined }}>
                  <div style={{ width:38, height:38, borderRadius:10, background:`${a.color}14`, border:`1px solid ${a.color}33`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1rem", flexShrink:0 }}>
                    {a.icon}
                  </div>
                  <div style={{ flex:1 }}>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".84rem", fontWeight:500 }}>{a.text}</p>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:"rgba(240,237,232,.35)", marginTop:2 }}>{a.time}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Level progress card */}
            <div className="p-card">
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
                <p style={{ fontWeight:700, fontSize:".9rem" }}>Level progress</p>
                <span style={{ fontWeight:800, fontSize:"1rem", color:curLv.color }}>{curLv.emoji} {curLv.name}</span>
              </div>
              <div style={{ display:"flex", gap:10, marginBottom:16 }}>
                {LEVELS.map((lv, i) => (
                  <div key={i} style={{ flex:1, textAlign:"center" }}>
                    <div style={{ width:36, height:36, borderRadius:"50%", background:points>=lv.min ? `${lv.color}22`:"rgba(255,255,255,.05)", border:`2px solid ${points>=lv.min ? lv.color:"rgba(255,255,255,.1)"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1rem", margin:"0 auto 5px" }}>
                      {points >= lv.min ? lv.emoji : "🔒"}
                    </div>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".6rem", color:points>=lv.min ? lv.color:"rgba(240,237,232,.3)", fontWeight:600 }}>{lv.name}</p>
                  </div>
                ))}
              </div>
              <div className="pbar">
                <div className="pbar-f" style={{ width:`${pct}%`, background:`linear-gradient(90deg,${curLv.color},${nextLv?.color||curLv.color})` }} />
              </div>
              {nextLv && <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.35)", marginTop:6 }}>{nextLv.min - points} pts to reach {nextLv.name}</p>}
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════
            SETTINGS TAB
        ═══════════════════════════════════ */}
        {activeTab === "settings" && (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <SettingsCard title="Notifications" items={[
              { label:"New matches",       sub:"Get notified when you match with someone" },
              { label:"Messages",          sub:"Alerts for new chat messages"              },
              { label:"Game invites",      sub:"When a match challenges you to a game"    },
              { label:"Likes",             sub:"When someone likes your profile"           },
            ]}/>

            <SettingsCard title="Privacy" items={[
              { label:"Show online status",  sub:"Let matches see when you're active"   },
              { label:"Show distance",       sub:"Display how far away you are"         },
              { label:"Read receipts",       sub:"Let matches know you've read messages" },
            ]}/>

            <SettingsCard title="Matching" items={[
              { label:"Global matching",  sub:"Match with people outside your area" },
              { label:"Show me first",    sub:"Prioritise my profile in searches"   },
            ]}/>

            {/* Danger zone */}
            <div className="p-card" style={{ border:"1px solid rgba(255,107,107,.2)" }}>
              <p style={{ fontWeight:700, fontSize:".9rem", marginBottom:14, color:"#ff6b6b" }}>Danger zone</p>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                <button style={{ background:"rgba(255,107,107,.08)", border:"1px solid rgba(255,107,107,.2)", borderRadius:10, padding:"11px 16px", cursor:"pointer", color:"#ff6b6b", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".82rem", textAlign:"left", transition:"all .2s" }} onMouseEnter={e => e.target.style.background="rgba(255,107,107,.15)"} onMouseLeave={e => e.target.style.background="rgba(255,107,107,.08)"}>
                  Pause my profile
                </button>
                <button style={{ background:"rgba(255,107,107,.08)", border:"1px solid rgba(255,107,107,.2)", borderRadius:10, padding:"11px 16px", cursor:"pointer", color:"#ff6b6b", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".82rem", textAlign:"left", transition:"all .2s" }} onClick={() => setScreen("landing")} onMouseEnter={e => e.target.style.background="rgba(255,107,107,.15)"} onMouseLeave={e => e.target.style.background="rgba(255,107,107,.08)"}>
                  Log out
                </button>
                <button style={{ background:"rgba(255,107,107,.08)", border:"1px solid rgba(255,107,107,.2)", borderRadius:10, padding:"11px 16px", cursor:"pointer", color:"#ff6b6b", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".82rem", textAlign:"left", transition:"all .2s" }} onMouseEnter={e => e.target.style.background="rgba(255,107,107,.15)"} onMouseLeave={e => e.target.style.background="rgba(255,107,107,.08)"}>
                  Delete account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Reusable settings card with toggles ───────────────────────────────────────
const SettingsCard = ({ title, items }) => {
  const [toggles, setToggles] = useState(items.map(() => true));

  const flip = i => setToggles(prev => prev.map((v, j) => j === i ? !v : v));

  return (
    <div style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:18, padding:"18px 20px" }}>
      <p style={{ fontWeight:700, fontSize:".9rem", marginBottom:4 }}>{title}</p>
      {items.map((item, i) => (
        <div key={i} className="setting-row" style={{ borderBottom:i===items.length-1 ? "none":undefined }}>
          <div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".86rem", fontWeight:500, marginBottom:2 }}>{item.label}</p>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.38)" }}>{item.sub}</p>
          </div>
          <button className="toggle" style={{ background:toggles[i] ? "#e8ff47":"rgba(255,255,255,.12)" }} onClick={() => flip(i)}>
            <div className="toggle-knob" style={{ left:toggles[i] ? 23:3 }} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default Profile;
