// src/components/VideoCall.jsx
// In-app video call UI with controls, chat sidebar, and call states

import React, { useState, useEffect, useRef } from 'react';
import { MATCHES_DATA } from '../data/appData';

// ── Call states ───────────────────────────────────────────────────────────────
// idle | ringing | connected | ended

// ── Format call duration ──────────────────────────────────────────────────────
const formatDuration = secs => {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

// ── Incoming call banner (shown from Chat screen) ────────────────────────────
export const IncomingCallBanner = ({ caller, onAccept, onDecline }) => (
  <div style={{
    position:"fixed", top:20, left:"50%", transform:"translateX(-50%)",
    background:"rgba(14,14,20,.97)", border:"1px solid rgba(255,255,255,.12)",
    borderRadius:20, padding:"16px 20px", zIndex:9999,
    backdropFilter:"blur(20px)", animation:"slideUp .3s ease",
    display:"flex", alignItems:"center", gap:16, minWidth:320,
    boxShadow:"0 8px 40px rgba(0,0,0,.5)", fontFamily:"'Syne',sans-serif",
  }}>
    <div style={{ width:44, height:44, borderRadius:"50%", background:caller.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.3rem", flexShrink:0, border:"2px solid rgba(255,255,255,.15)" }}>
      {caller.emoji}
    </div>
    <div style={{ flex:1 }}>
      <p style={{ fontWeight:700, fontSize:".9rem", marginBottom:2 }}>{caller.name} is calling...</p>
      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", color:"rgba(240,237,232,.45)" }}>Video call</p>
    </div>
    <div style={{ display:"flex", gap:8 }}>
      <button onClick={onDecline} style={{ width:38, height:38, borderRadius:"50%", border:"none", background:"rgba(255,100,100,.2)", color:"#ff6b6b", cursor:"pointer", fontSize:"1rem", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .2s" }}
        onMouseEnter={e => e.currentTarget.style.background="rgba(255,100,100,.35)"}
        onMouseLeave={e => e.currentTarget.style.background="rgba(255,100,100,.2)"}>
        📵
      </button>
      <button onClick={onAccept} style={{ width:38, height:38, borderRadius:"50%", border:"none", background:"rgba(74,222,128,.2)", color:"#4ade80", cursor:"pointer", fontSize:"1rem", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .2s" }}
        onMouseEnter={e => e.currentTarget.style.background="rgba(74,222,128,.35)"}
        onMouseLeave={e => e.currentTarget.style.background="rgba(74,222,128,.2)"}>
        📹
      </button>
    </div>
  </div>
);

// ── Main VideoCall component ──────────────────────────────────────────────────
const VideoCall = ({ setScreen, callee, onCallEnd }) => {
  const match = callee || MATCHES_DATA[0];

  const [callState,   setCallState]   = useState("ringing"); // ringing | connected | ended
  const [duration,    setDuration]    = useState(0);
  const [muted,       setMuted]       = useState(false);
  const [videoOff,    setVideoOff]    = useState(false);
  const [speakerOff,  setSpeakerOff]  = useState(false);
  const [showChat,    setShowChat]    = useState(false);
  const [chatInput,   setChatInput]   = useState("");
  const [chatMsgs,    setChatMsgs]    = useState([]);
  const [fullscreen,  setFullscreen]  = useState(false);
  const [showControls,setShowControls]= useState(true);
  const [quality,     setQuality]     = useState("HD");
  const [reaction,    setReaction]    = useState(null);
  const [incomingCall,setIncomingCall]= useState(null); // demo: simulate an incoming call

  const timerRef     = useRef(null);
  const hideCtrlRef  = useRef(null);
  const chatBottomRef= useRef(null);

  // ── Auto-connect after ringing ──────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setCallState("connected"), 2800);
    return () => clearTimeout(t);
  }, []);

  // ── Duration timer ──────────────────────────────────────────────────────
  useEffect(() => {
    if (callState !== "connected") return;
    timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [callState]);

  // ── Auto-hide controls ──────────────────────────────────────────────────
  useEffect(() => {
    if (!showControls) return;
    clearTimeout(hideCtrlRef.current);
    hideCtrlRef.current = setTimeout(() => {
      if (callState === "connected") setShowControls(false);
    }, 4000);
    return () => clearTimeout(hideCtrlRef.current);
  }, [showControls, callState]);

  // ── Scroll chat to bottom ───────────────────────────────────────────────
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [chatMsgs]);

  // ── Simulate their chat replies ─────────────────────────────────────────
  useEffect(() => {
    if (callState !== "connected") return;
    const replies = [
      "You look great! 😊",
      "Can you hear me clearly?",
      "This is so nice!",
      "Your background is cool 👀",
    ];
    const t = setTimeout(() => {
      setChatMsgs(p => [...p, { id:Date.now(), from:"them", text:replies[Math.floor(Math.random()*replies.length)], time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) }]);
    }, 5000);
    return () => clearTimeout(t);
  }, [callState]);

  const sendChat = () => {
    if (!chatInput.trim()) return;
    setChatMsgs(p => [...p, { id:Date.now(), from:"me", text:chatInput.trim(), time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) }]);
    setChatInput("");
  };

  const sendReaction = emoji => {
    setReaction(emoji);
    setTimeout(() => setReaction(null), 2000);
  };

  const handleEndCall = () => {
    clearInterval(timerRef.current);
    setCallState("ended");
    setTimeout(() => {
      if (onCallEnd) onCallEnd();
      setScreen("chat");
    }, 2000);
  };

  const reactions = ["❤️","😂","👏","😮","🔥","👋"];

  return (
    <div
      style={{ position:"fixed", inset:0, background:"#0a0a12", fontFamily:"'Syne',sans-serif", color:"#f0ede8", zIndex:500, display:"flex", cursor:callState==="connected" ? "none":"default" }}
      onMouseMove={() => { if (callState==="connected") setShowControls(true); }}
      onClick={() => { if (callState==="connected") setShowControls(true); }}
      style={{ position:"fixed", inset:0, background:"#0a0a12", fontFamily:"'Syne',sans-serif", color:"#f0ede8", zIndex:500, display:"flex", cursor:"default" }}
    >
      <style>{`
        @keyframes ringPulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.08);opacity:.85} }
        @keyframes reactionFloat { 0%{transform:translateY(0) scale(1);opacity:1} 100%{transform:translateY(-80px) scale(1.5);opacity:0} }
        @keyframes fadeInUp { from{transform:translateY(20px);opacity:0} to{transform:translateY(0);opacity:1} }
        .ctrl-btn { width:52px; height:52px; border-radius:50%; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:1.2rem; transition:all .2s; flex-shrink:0; }
        .ctrl-btn:hover { transform:scale(1.08); }
        .ctrl-btn.active { background:rgba(255,255,255,.15) !important; }
        .ctrl-btn.off { background:rgba(255,100,100,.25) !important; }
        .end-btn { width:60px; height:60px; border-radius:50%; border:none; background:#ff4444; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:1.4rem; transition:all .2s; box-shadow:0 4px 20px rgba(255,68,68,.4); }
        .end-btn:hover { transform:scale(1.08); box-shadow:0 6px 28px rgba(255,68,68,.6); }
        .chat-bubble-me   { background:#e8ff47; color:#0b0b10; border-radius:14px 14px 4px 14px; padding:8px 12px; max-width:75%; font-family:'DM Sans',sans-serif; font-size:.82rem; font-weight:500; align-self:flex-end; }
        .chat-bubble-them { background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.12); border-radius:14px 14px 14px 4px; padding:8px 12px; max-width:75%; font-family:'DM Sans',sans-serif; font-size:.82rem; align-self:flex-start; }
        .quality-badge { background:rgba(0,0,0,.5); border:1px solid rgba(255,255,255,.15); border-radius:6px; padding:3px 8px; font-size:.62rem; font-weight:700; color:rgba(240,237,232,.7); backdrop-filter:blur(8px); }
        .reaction-chip { background:rgba(0,0,0,.4); border:1px solid rgba(255,255,255,.1); border-radius:100px; padding:5px 12px; font-size:1rem; cursor:pointer; transition:transform .18s; backdrop-filter:blur(8px); }
        .reaction-chip:hover { transform:scale(1.2); }
      `}</style>

      {/* ── MAIN VIDEO AREA ── */}
      <div style={{ flex:1, position:"relative", overflow:"hidden" }}>

        {/* Their video (simulated background) */}
        <div style={{ position:"absolute", inset:0, background:`linear-gradient(135deg, ${match.bg} 0%, #0a0a12 100%)`, display:"flex", alignItems:"center", justifyContent:"center" }}>
          {callState === "connected" ? (
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:"6rem", marginBottom:16, filter:"drop-shadow(0 0 40px rgba(232,255,71,.2))" }}>{match.emoji}</div>
              <div style={{ background:"rgba(0,0,0,.3)", borderRadius:100, padding:"4px 14px", backdropFilter:"blur(8px)", display:"inline-block" }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", color:"rgba(240,237,232,.6)" }}>Camera simulation</p>
              </div>
            </div>
          ) : callState === "ringing" ? (
            <div style={{ textAlign:"center", animation:"ringPulse 1.5s ease-in-out infinite" }}>
              <div style={{ width:100, height:100, borderRadius:"50%", background:match.bg, border:"3px solid rgba(232,255,71,.4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"3rem", margin:"0 auto 20px", boxShadow:"0 0 60px rgba(232,255,71,.2)" }}>
                {match.emoji}
              </div>
              <p style={{ fontWeight:800, fontSize:"1.3rem", marginBottom:6 }}>Calling {match.name}...</p>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", color:"rgba(240,237,232,.45)" }}>Ringing</p>
            </div>
          ) : (
            <div style={{ textAlign:"center", animation:"fadeInUp .4s ease" }}>
              <p style={{ fontSize:"3rem", marginBottom:14 }}>📵</p>
              <p style={{ fontWeight:800, fontSize:"1.3rem", marginBottom:6 }}>Call ended</p>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", color:"rgba(240,237,232,.45)" }}>Duration: {formatDuration(duration)}</p>
            </div>
          )}
        </div>

        {/* My video (picture-in-picture) */}
        {callState === "connected" && (
          <div style={{ position:"absolute", top:20, right:showChat ? 320 : 20, width:140, height:190, borderRadius:16, background:"linear-gradient(135deg,#1a1a2e,#16213e)", border:"2px solid rgba(255,255,255,.15)", overflow:"hidden", boxShadow:"0 8px 32px rgba(0,0,0,.5)", transition:"right .3s ease" }}>
            {videoOff ? (
              <div style={{ height:"100%", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8 }}>
                <span style={{ fontSize:"2rem" }}>😊</span>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", color:"rgba(240,237,232,.4)" }}>Camera off</p>
              </div>
            ) : (
              <div style={{ height:"100%", display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg,#1e1e3a,#0f1f2e)" }}>
                <span style={{ fontSize:"2.5rem" }}>😊</span>
              </div>
            )}
            <div style={{ position:"absolute", bottom:8, left:8, display:"flex", gap:4 }}>
              {muted && <div style={{ background:"rgba(255,68,68,.8)", borderRadius:100, padding:"2px 7px", fontSize:".58rem", fontWeight:700 }}>MUTED</div>}
            </div>
          </div>
        )}

        {/* Floating reaction */}
        {reaction && (
          <div style={{ position:"absolute", bottom:120, left:"50%", transform:"translateX(-50%)", fontSize:"3rem", animation:"reactionFloat 2s ease forwards", pointerEvents:"none" }}>
            {reaction}
          </div>
        )}

        {/* Top bar */}
        <div style={{ position:"absolute", top:0, left:0, right:0, padding:"16px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", background:"linear-gradient(to bottom,rgba(0,0,0,.6),transparent)", transition:"opacity .3s", opacity:showControls || callState !== "connected" ? 1 : 0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:36, height:36, borderRadius:"50%", background:match.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem" }}>{match.emoji}</div>
            <div>
              <p style={{ fontWeight:700, fontSize:".88rem" }}>{match.name}</p>
              {callState === "connected" && <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:"rgba(240,237,232,.55)" }}>{formatDuration(duration)}</p>}
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span className="quality-badge">{quality}</span>
            <button onClick={() => setShowChat(!showChat)} style={{ background:"rgba(255,255,255,.1)", border:"1px solid rgba(255,255,255,.15)", borderRadius:8, padding:"6px 12px", cursor:"pointer", color:"#f0ede8", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".74rem", transition:"all .2s" }}>
              💬 {showChat ? "Hide" : "Chat"}
              {chatMsgs.filter(m => m.from==="them").length > 0 && !showChat && (
                <span style={{ background:"#e8ff47", color:"#0b0b10", borderRadius:100, padding:"0 5px", fontSize:".6rem", fontWeight:800, marginLeft:5 }}>
                  {chatMsgs.filter(m => m.from==="them").length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Reactions bar */}
        {callState === "connected" && (
          <div style={{ position:"absolute", bottom:120, left:20, display:"flex", gap:6, transition:"opacity .3s", opacity:showControls ? 1 : 0 }}>
            {reactions.map(r => (
              <button key={r} className="reaction-chip" onClick={() => sendReaction(r)}>{r}</button>
            ))}
          </div>
        )}

        {/* Bottom controls */}
        {callState !== "ended" && (
          <div style={{ position:"absolute", bottom:0, left:0, right:showChat ? 320 : 0, padding:"20px 24px 32px", display:"flex", alignItems:"center", justifyContent:"center", gap:14, background:"linear-gradient(to top,rgba(0,0,0,.7),transparent)", transition:"opacity .3s, right .3s", opacity:showControls || callState !== "connected" ? 1 : 0 }}>

            {/* Mute */}
            <div style={{ textAlign:"center" }}>
              <button className={`ctrl-btn ${muted ? "off" : ""}`} style={{ background:muted ? "rgba(255,100,100,.25)":"rgba(255,255,255,.12)" }} onClick={() => setMuted(!muted)}>
                {muted ? "🔇" : "🎙️"}
              </button>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".62rem", color:"rgba(240,237,232,.4)", marginTop:5 }}>{muted ? "Unmute":"Mute"}</p>
            </div>

            {/* Video */}
            <div style={{ textAlign:"center" }}>
              <button className={`ctrl-btn ${videoOff ? "off" : ""}`} style={{ background:videoOff ? "rgba(255,100,100,.25)":"rgba(255,255,255,.12)" }} onClick={() => setVideoOff(!videoOff)}>
                {videoOff ? "📵" : "📹"}
              </button>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".62rem", color:"rgba(240,237,232,.4)", marginTop:5 }}>{videoOff ? "Start video":"Stop video"}</p>
            </div>

            {/* End call */}
            <div style={{ textAlign:"center" }}>
              <button className="end-btn" onClick={handleEndCall}>📵</button>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".62rem", color:"rgba(240,237,232,.4)", marginTop:5 }}>End</p>
            </div>

            {/* Speaker */}
            <div style={{ textAlign:"center" }}>
              <button className={`ctrl-btn ${speakerOff ? "off" : ""}`} style={{ background:speakerOff ? "rgba(255,100,100,.25)":"rgba(255,255,255,.12)" }} onClick={() => setSpeakerOff(!speakerOff)}>
                {speakerOff ? "🔕" : "🔊"}
              </button>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".62rem", color:"rgba(240,237,232,.4)", marginTop:5 }}>{speakerOff ? "Speaker on":"Speaker off"}</p>
            </div>

            {/* Quality toggle */}
            <div style={{ textAlign:"center" }}>
              <button className="ctrl-btn" style={{ background:"rgba(255,255,255,.12)" }} onClick={() => setQuality(q => q==="HD" ? "SD" : "HD")}>
                📡
              </button>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".62rem", color:"rgba(240,237,232,.4)", marginTop:5 }}>{quality}</p>
            </div>
          </div>
        )}
      </div>

      {/* ── CHAT SIDEBAR ── */}
      {showChat && (
        <div style={{ width:300, background:"rgba(14,14,20,.97)", borderLeft:"1px solid rgba(255,255,255,.08)", display:"flex", flexDirection:"column", animation:"slideInRight .25s ease" }}>
          <style>{`@keyframes slideInRight{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
          <div style={{ padding:"16px 16px 12px", borderBottom:"1px solid rgba(255,255,255,.07)" }}>
            <p style={{ fontWeight:700, fontSize:".9rem" }}>In-call chat</p>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.4)", marginTop:2 }}>Messages are only visible during this call</p>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:"14px 14px", display:"flex", flexDirection:"column", gap:8 }}>
            {chatMsgs.length === 0 && (
              <div style={{ textAlign:"center", padding:"30px 0" }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.3)", lineHeight:1.6 }}>
                  Messages here are only visible to you and {match.name} during this call
                </p>
              </div>
            )}
            {chatMsgs.map(msg => (
              <div key={msg.id} className={msg.from==="me" ? "chat-bubble-me" : "chat-bubble-them"}>
                {msg.text}
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".58rem", opacity:.5, marginTop:3, textAlign:msg.from==="me" ? "right":"left" }}>{msg.time}</p>
              </div>
            ))}
            <div ref={chatBottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding:"10px 12px 16px", borderTop:"1px solid rgba(255,255,255,.07)", display:"flex", gap:7 }}>
            <input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key==="Enter" && sendChat()}
              placeholder="Type a message..."
              style={{ flex:1, background:"rgba(255,255,255,.06)", border:"1px solid rgba(255,255,255,.1)", borderRadius:10, padding:"9px 12px", color:"#f0ede8", fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", outline:"none" }}
            />
            <button onClick={sendChat} disabled={!chatInput.trim()} style={{ width:36, height:36, borderRadius:10, border:"none", background:chatInput.trim() ? "#e8ff47":"rgba(255,255,255,.06)", color:chatInput.trim() ? "#0b0b10":"rgba(240,237,232,.28)", cursor:chatInput.trim() ? "pointer":"default", fontSize:".9rem", transition:"all .2s", flexShrink:0 }}>
              ➤
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoCall;
