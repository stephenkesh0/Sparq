// src/components/Chat.jsx
import React, { useState, useEffect, useRef } from 'react';
import { MATCHES_DATA, AUTO_REPLIES } from '../data/appData';

const Chat = ({ setScreen, activeChat, setActiveChat, setGameMatch, onStartCall }) => {
  const [chats,     setChats]     = useState(MATCHES_DATA.map(m => ({ ...m, messages:[...m.messages] })));
  const [input,     setInput]     = useState("");
  const [typing,    setTyping]    = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  const active      = chats.find(c => c.id === activeChat?.id) || chats[0];
  const totalUnread = chats.reduce((a, c) => a + c.unread, 0);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [active?.messages, typing]);

  const selectChat = c => {
    setActiveChat(c);
    setChats(prev => prev.map(ch => ch.id === c.id ? { ...ch, unread:0 } : ch));
  };

  const sendMsg = text => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput(""); setShowEmoji(false);
    const nm = { id:Date.now(), from:"me", text:msg, time:new Date().toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }) };
    setChats(prev => prev.map(c => c.id === active.id ? { ...c, messages:[...c.messages, nm], lastMsg:msg, lastTime:"now" } : c));
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const reply = { id:Date.now()+1, from:"them", text:AUTO_REPLIES[Math.floor(Math.random()*AUTO_REPLIES.length)], time:new Date().toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }) };
      setChats(prev => prev.map(c => c.id === active.id ? { ...c, messages:[...c.messages, reply], lastMsg:reply.text, lastTime:"now" } : c));
    }, 1400 + Math.random() * 800);
  };

  const emojis      = ["😊","😂","❤️","🔥","👀","✨","🎉","😍","🤔","💯","🙌","😎"];
  const suggestions = ["What are you up to this weekend? 😊","Have you tried the games yet? ⚡","Favourite food? 🍕","Where would you travel first? ✈️"];

  return (
    <div style={{ marginLeft:68, height:"100vh", display:"flex", background:"#0b0b10", overflow:"hidden", fontFamily:"'Syne',sans-serif" }}>
      <style>{`
        .contact-row { display:flex; align-items:center; gap:11px; padding:10px 12px; border-radius:11px; cursor:pointer; transition:background .18s; }
        .contact-row:hover { background:rgba(255,255,255,.05); }
        .contact-row.active-c { background:rgba(232,255,71,.08); }
        .bubble-me { background:#e8ff47; color:#0b0b10; border-radius:18px 18px 4px 18px; padding:10px 14px; max-width:72%; font-family:'DM Sans',sans-serif; font-size:.86rem; line-height:1.5; font-weight:500; animation:popIn .2s ease; word-break:break-word; }
        .bubble-them { background:rgba(255,255,255,.07); color:#f0ede8; border:1px solid rgba(255,255,255,.08); border-radius:18px 18px 18px 4px; padding:10px 14px; max-width:72%; font-family:'DM Sans',sans-serif; font-size:.86rem; line-height:1.5; animation:popIn .2s ease; word-break:break-word; }
        .emoji-grid { display:grid; grid-template-columns:repeat(6,1fr); gap:4px; padding:9px; background:rgba(14,14,20,.98); border:1px solid rgba(255,255,255,.1); border-radius:13px; position:absolute; bottom:58px; left:0; z-index:50; box-shadow:0 8px 32px rgba(0,0,0,.5); }
        .emoji-btn { width:33px; height:33px; border-radius:7px; border:none; background:transparent; cursor:pointer; font-size:1.1rem; transition:background .15s; }
        .emoji-btn:hover { background:rgba(255,255,255,.08); }
        .suggestion-chip { background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.09); border-radius:100px; padding:5px 12px; font-family:'DM Sans',sans-serif; font-size:.72rem; color:rgba(240,237,232,.55); cursor:pointer; white-space:nowrap; transition:all .18s; }
        .suggestion-chip:hover { border-color:rgba(232,255,71,.35); color:#e8ff47; }
        .chat-inp { flex:1; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); border-radius:11px; padding:11px 14px; color:#f0ede8; font-family:'DM Sans',sans-serif; font-size:.88rem; outline:none; transition:border-color .2s; resize:none; line-height:1.4; max-height:100px; }
        .chat-inp:focus { border-color:rgba(232,255,71,.4); }
        .chat-inp::placeholder { color:rgba(240,237,232,.25); }
        .ic-btn { width:36px; height:36px; border-radius:9px; border:none; background:rgba(255,255,255,.05); color:rgba(240,237,232,.5); cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:.92rem; transition:all .18s; flex-shrink:0; }
        .ic-btn:hover { background:rgba(255,255,255,.1); color:#f0ede8; }
      `}</style>

      {/* ── Contacts panel ── */}
      <div style={{ width:285, borderRight:"1px solid rgba(255,255,255,.07)", display:"flex", flexDirection:"column", flexShrink:0 }}>
        <div style={{ padding:"18px 14px 12px", borderBottom:"1px solid rgba(255,255,255,.06)" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
            <span style={{ fontWeight:800, fontSize:".96rem" }}>Messages</span>
            {totalUnread > 0 && <span style={{ background:"rgba(255,100,130,.15)", color:"#ff6482", borderRadius:100, padding:"2px 9px", fontSize:".68rem", fontWeight:700 }}>{totalUnread} new</span>}
          </div>
          <div style={{ position:"relative" }}>
            <span style={{ position:"absolute", left:9, top:"50%", transform:"translateY(-50%)", fontSize:".78rem", color:"rgba(240,237,232,.3)" }}>🔍</span>
            <input placeholder="Search..." style={{ width:"100%", background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,255,255,.07)", borderRadius:9, padding:"8px 10px 8px 28px", color:"#f0ede8", fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", outline:"none" }} />
          </div>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"7px" }}>
          {chats.map(c => (
            <div key={c.id} className={`contact-row ${c.id === active?.id ? "active-c" : ""}`} onClick={() => selectChat(c)}>
              <div style={{ position:"relative", flexShrink:0 }}>
                <div style={{ width:42, height:42, borderRadius:"50%", background:c.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.25rem", border:c.id===active?.id ? "2px solid #e8ff47":"2px solid transparent" }}>{c.emoji}</div>
                {c.online && <div style={{ position:"absolute", bottom:1, right:1, width:9, height:9, background:"#4ade80", borderRadius:"50%", border:"2px solid #0b0b10" }} />}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:2 }}>
                  <p style={{ fontWeight:700, fontSize:".84rem" }}>{c.name}</p>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".64rem", color:"rgba(240,237,232,.3)" }}>{c.lastTime}</p>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", color:"rgba(240,237,232,.4)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:140 }}>{c.lastMsg}</p>
                  {c.unread > 0 && <div style={{ width:16, height:16, background:"#e8ff47", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:".58rem", fontWeight:800, color:"#0b0b10", flexShrink:0 }}>{c.unread}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Chat window ── */}
      {active && (
        <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0 }}>
          {/* Header */}
          <div style={{ padding:"13px 18px", borderBottom:"1px solid rgba(255,255,255,.07)", display:"flex", alignItems:"center", justifyContent:"space-between", background:"rgba(11,11,16,.9)", backdropFilter:"blur(10px)" }}>
            <div style={{ display:"flex", alignItems:"center", gap:11 }}>
              <div style={{ position:"relative" }}>
                <div style={{ width:40, height:40, borderRadius:"50%", background:active.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.2rem" }}>{active.emoji}</div>
                {active.online && <div style={{ position:"absolute", bottom:1, right:1, width:9, height:9, background:"#4ade80", borderRadius:"50%", border:"2px solid #0b0b10" }} />}
              </div>
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <p style={{ fontWeight:700, fontSize:".9rem" }}>{active.name}, {active.age}</p>
                  <span style={{ background:"rgba(232,255,71,.1)", color:"#e8ff47", border:"1px solid rgba(232,255,71,.2)", borderRadius:100, padding:"2px 9px", fontSize:".66rem", fontWeight:700 }}>✦ {active.match}%</span>
                </div>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", color:active.online ? "#4ade80":"rgba(240,237,232,.35)", marginTop:1 }}>{active.online ? "Online now":"Offline"}</p>
              </div>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => onStartCall && onStartCall(active)} style={{ background:"linear-gradient(135deg,rgba(74,222,128,.15),rgba(74,222,128,.05))", border:"1px solid rgba(74,222,128,.3)", borderRadius:9, padding:"8px 14px", cursor:"pointer", display:"flex", alignItems:"center", gap:6, color:"#4ade80", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".74rem", transition:"all .2s" }}>
                📹 Video call
              </button>
              <button onClick={() => { setGameMatch(active); setScreen("games"); }} style={{ background:"linear-gradient(135deg,rgba(124,111,255,.15),rgba(124,111,255,.05))", border:"1px solid rgba(124,111,255,.3)", borderRadius:9, padding:"8px 14px", cursor:"pointer", display:"flex", alignItems:"center", gap:6, color:"#f0ede8", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".74rem" }}>
                ⚡ Play game
              </button>
            </div>
          </div>

          {/* Interest pills */}
          <div style={{ padding:"7px 18px", borderBottom:"1px solid rgba(255,255,255,.05)", display:"flex", gap:6, overflowX:"auto" }}>
            {active.interests.map(i => (
              <span key={i} style={{ background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,255,255,.07)", borderRadius:100, padding:"3px 10px", fontSize:".68rem", color:"rgba(240,237,232,.5)", fontFamily:"'DM Sans',sans-serif", whiteSpace:"nowrap" }}>{i}</span>
            ))}
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:"18px 18px 10px" }}>
            {active.messages.map(msg => (
              <div key={msg.id} style={{ marginBottom:9, display:"flex", flexDirection:msg.from==="me" ? "row-reverse":"row", alignItems:"flex-end", gap:7 }}>
                {msg.from === "them" && (
                  <div style={{ width:24, height:24, borderRadius:"50%", background:active.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:".75rem", flexShrink:0 }}>{active.emoji}</div>
                )}
                <div>
                  <div className={msg.from === "me" ? "bubble-me":"bubble-them"}>{msg.text}</div>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".62rem", color:"rgba(240,237,232,.25)", marginTop:3, textAlign:msg.from==="me" ? "right":"left" }}>
                    {msg.time}{msg.from==="me" && " ✓✓"}
                  </p>
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display:"flex", alignItems:"flex-end", gap:7, marginBottom:9 }}>
                <div style={{ width:24, height:24, borderRadius:"50%", background:active.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:".75rem" }}>{active.emoji}</div>
                <div className="bubble-them" style={{ padding:"11px 15px" }}>
                  <div style={{ display:"flex", gap:4 }}>
                    {[0,.2,.4].map((d,i) => <div key={i} style={{ width:6, height:6, borderRadius:"50%", background:"rgba(240,237,232,.4)", animation:"typingPulse 1.2s ease-in-out infinite", animationDelay:`${d}s` }} />)}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestion chips */}
          <div style={{ padding:"6px 18px 0", display:"flex", gap:6, overflowX:"auto" }}>
            {suggestions.map((s,i) => <button key={i} className="suggestion-chip" onClick={() => sendMsg(s)}>{s}</button>)}
          </div>

          {/* Input bar */}
          <div style={{ padding:"9px 18px 16px", position:"relative" }}>
            {showEmoji && (
              <div className="emoji-grid">
                {emojis.map(e => <button key={e} className="emoji-btn" onClick={() => { setInput(p => p+e); setShowEmoji(false); inputRef.current?.focus(); }}>{e}</button>)}
              </div>
            )}
            <div style={{ display:"flex", gap:7, alignItems:"flex-end" }}>
              <button className="ic-btn" onClick={() => setShowEmoji(!showEmoji)}>😊</button>
              <textarea ref={inputRef} className="chat-inp" placeholder={`Message ${active.name}...`} value={input} rows={1} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key==="Enter" && !e.shiftKey) { e.preventDefault(); sendMsg(); } }} />
              <button className="ic-btn">📎</button>
              <button onClick={() => sendMsg()} disabled={!input.trim()} style={{ width:38, height:38, borderRadius:9, border:"none", background:input.trim() ? "#e8ff47":"rgba(255,255,255,.06)", color:input.trim() ? "#0b0b10":"rgba(240,237,232,.28)", cursor:input.trim() ? "pointer":"default", fontSize:".95rem", flexShrink:0, transition:"all .2s" }}>➤</button>
            </div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".63rem", color:"rgba(240,237,232,.2)", textAlign:"center", marginTop:6 }}>
              Enter to send · Shift+Enter for new line
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
