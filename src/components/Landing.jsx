// src/components/Landing.jsx
import React, { useState } from 'react';
import { Logo } from './Shared';
import { INTERESTS_LIST } from '../data/appData';

const Landing = ({ setScreen }) => {
  const [selInterests, setSelInterests] = useState(["Music", "Gaming"]);

  const floatTags = [
    { label:"Music Lover", x:8,  y:18, d:0   },
    { label:"Foodie",      x:78, y:12, d:.4  },
    { label:"Gamer",       x:85, y:55, d:.8  },
    { label:"Traveler",    x:5,  y:65, d:1.2 },
    { label:"Artist",      x:60, y:80, d:.6  },
  ];

  const toggleInterest = item =>
    setSelInterests(p => p.includes(item) ? p.filter(i => i !== item) : [...p, item]);

  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0f", color:"#f0ede8", overflowX:"hidden", fontFamily:"'Syne',sans-serif" }}>
      <style>{`
        .float-tag { position:absolute; background:rgba(255,255,255,.07); backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,.1); border-radius:100px; padding:6px 14px; font-size:.72rem; font-weight:600; color:rgba(240,237,232,.75); animation:float 4s ease-in-out infinite; white-space:nowrap; font-family:'Syne',sans-serif; }
        .feat-card { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:20px; padding:26px; transition:border-color .3s,transform .3s; }
        .feat-card:hover { border-color:rgba(232,255,71,.3); transform:translateY(-4px); }
        .l-nav-btn { color:#f0ede8; font-size:.82rem; letter-spacing:.07em; opacity:.55; transition:opacity .2s; background:none; border:none; cursor:pointer; font-family:'Syne',sans-serif; }
        .l-nav-btn:hover { opacity:1; }
      `}</style>

      {/* Navbar */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:100, padding:"16px 40px", display:"flex", alignItems:"center", justifyContent:"space-between", background:"rgba(10,10,15,.88)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(255,255,255,.06)" }}>
        <Logo />
        <div style={{ display:"flex", gap:32 }}>
          {["How it works","Features","Games"].map(l => <button key={l} className="l-nav-btn">{l}</button>)}
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <button style={{ background:"transparent", color:"#f0ede8", border:"1px solid rgba(240,237,232,.2)", padding:"9px 20px", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".82rem", cursor:"pointer", borderRadius:100 }} onClick={() => setScreen("auth")}>
            Log in
          </button>
          <button className="btn-primary" style={{ borderRadius:100, padding:"10px 22px", fontSize:".82rem" }} onClick={() => setScreen("auth")}>
            Join free
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ position:"relative", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"120px 24px 80px", overflow:"hidden" }}>
        <div className="glow-orb" style={{ width:500, height:500, background:"rgba(232,255,71,.08)", top:"10%", left:"-10%" }} />
        <div className="glow-orb" style={{ width:400, height:400, background:"rgba(120,80,255,.1)", bottom:"10%", right:"-5%" }} />
        <div className="glow-orb" style={{ width:300, height:300, background:"rgba(255,100,120,.07)", top:"40%", right:"20%" }} />
        {floatTags.map((t,i) => (
          <div key={i} className="float-tag" style={{ left:`${t.x}%`, top:`${t.y}%`, animationDelay:`${t.d}s` }}>{t.label}</div>
        ))}
        <div style={{ maxWidth:780, textAlign:"center", position:"relative", zIndex:2 }}>
          <div className="badge" style={{ marginBottom:28 }}>✦ A new kind of connection</div>
          <h1 style={{ fontSize:"clamp(3rem,7vw,5.5rem)", fontWeight:800, lineHeight:1, letterSpacing:"-.04em", marginBottom:24 }}>
            Meet people who<span style={{ color:"#e8ff47" }}> get</span> you.
          </h1>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"1.1rem", fontWeight:300, lineHeight:1.7, color:"rgba(240,237,232,.6)", maxWidth:520, margin:"0 auto 40px" }}>
            Match by interests, break the ice with games, and earn rewards as you connect. Dating, reimagined.
          </p>
          <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap", marginBottom:16 }}>
            <button className="btn-primary" style={{ fontSize:"1rem", padding:"15px 38px", borderRadius:100 }} onClick={() => setScreen("auth")}>
              Get started — it's free
            </button>
            <button style={{ background:"transparent", color:"#f0ede8", border:"1px solid rgba(240,237,232,.22)", padding:"15px 34px", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:"1rem", cursor:"pointer", borderRadius:100 }}>
              See how it works →
            </button>
          </div>
          <p style={{ fontSize:".76rem", color:"rgba(240,237,232,.28)", fontFamily:"'DM Sans',sans-serif" }}>
            No credit card required · Available worldwide
          </p>
        </div>
      </section>

      {/* Interactive interest demo */}
      <section style={{ padding:"60px 24px", maxWidth:860, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:36 }}>
          <div className="badge" style={{ marginBottom:14 }}>Step 1</div>
          <h2 style={{ fontSize:"2.2rem", fontWeight:800, letterSpacing:"-.03em", marginBottom:10 }}>Pick your vibe</h2>
          <p style={{ fontFamily:"'DM Sans',sans-serif", color:"rgba(240,237,232,.5)", fontSize:".9rem" }}>
            Select interests and we'll find people who match your energy
          </p>
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:9, justifyContent:"center", marginBottom:28 }}>
          {INTERESTS_LIST.map(item => (
            <button key={item} className={`interest-tag ${selInterests.includes(item) ? "active" : ""}`} onClick={() => toggleInterest(item)}>
              {item}
            </button>
          ))}
        </div>
        <div style={{ textAlign:"center" }}>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", color:"rgba(240,237,232,.4)", marginBottom:18 }}>
            {selInterests.length} interests selected
          </p>
          <button className="btn-primary" onClick={() => setScreen("auth")}>Find my matches →</button>
        </div>
      </section>

      {/* Features grid */}
      <section style={{ padding:"60px 24px", maxWidth:1050, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:44 }}>
          <h2 style={{ fontSize:"2.2rem", fontWeight:800, letterSpacing:"-.03em" }}>Built different, on purpose</h2>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:14 }}>
          {[
            { icon:"🎯", title:"Interest Matching",  desc:"Match with people who share your passions and energy."             },
            { icon:"🎮", title:"Icebreaker Games",   desc:"Play word games and trivia — conversation starts naturally."       },
            { icon:"⚡", title:"Earn & Unlock",      desc:"The more you connect and play, the more features you unlock."      },
            { icon:"💬", title:"Chat First",         desc:"Build real rapport before deciding to meet up."                    },
            { icon:"🌍", title:"Local & Global",     desc:"Meet people nearby or across the world."                          },
            { icon:"🎥", title:"Optional Video",     desc:"Share a video if you want — personality comes first."             },
          ].map((f,i) => (
            <div key={i} className="feat-card">
              <div style={{ fontSize:"2rem", marginBottom:14 }}>{f.icon}</div>
              <h3 style={{ fontWeight:700, fontSize:"1rem", marginBottom:8 }}>{f.title}</h3>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".85rem", color:"rgba(240,237,232,.5)", lineHeight:1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:"80px 24px", textAlign:"center", position:"relative", overflow:"hidden" }}>
        <div className="glow-orb" style={{ width:600, height:300, background:"rgba(232,255,71,.05)", top:"50%", left:"50%", transform:"translate(-50%,-50%)" }} />
        <div style={{ position:"relative", zIndex:2 }}>
          <h2 style={{ fontSize:"clamp(2rem,5vw,3rem)", fontWeight:800, letterSpacing:"-.04em", marginBottom:14 }}>Ready to meet your people?</h2>
          <p style={{ fontFamily:"'DM Sans',sans-serif", color:"rgba(240,237,232,.5)", marginBottom:32, fontSize:".95rem" }}>
            Join thousands finding meaningful connections on Sparq.
          </p>
          <button className="btn-primary" style={{ fontSize:"1rem", padding:"16px 44px", borderRadius:100 }} onClick={() => setScreen("auth")}>
            Create your profile →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop:"1px solid rgba(255,255,255,.07)", padding:"28px 40px", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:14 }}>
        <Logo />
        <div style={{ display:"flex", gap:24 }}>
          {["Privacy","Terms","Safety","Help"].map(l => (
            <button key={l} style={{ background:"none", border:"none", color:"rgba(240,237,232,.32)", fontSize:".78rem", cursor:"pointer", fontFamily:"'DM Sans',sans-serif" }}>{l}</button>
          ))}
        </div>
        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", color:"rgba(240,237,232,.22)" }}>© 2026 Sparq</p>
      </footer>
    </div>
  );
};

export default Landing;
