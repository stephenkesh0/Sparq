// src/components/Auth.jsx
import React, { useState } from 'react';
import { Logo } from './Shared';
import { INTERESTS_LIST } from '../data/appData';

const Auth = ({ setScreen, onLogin }) => {
  const [page, setPage]           = useState("login"); // login | signup | step2
  const [selInt, setSelInt]       = useState([]);
  const [showPass, setShowPass]   = useState(false);
  const [form, setForm]           = useState({ name:"", email:"", password:"", dob:"", gender:"" });
  const [errors, setErrors]       = useState({});

  const hc = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const toggleInt = item =>
    setSelInt(p => p.includes(item) ? p.filter(i => i !== item) : [...p, item]);

  const valLogin = () => {
    const e = {};
    if (!form.email.includes("@")) e.email = "Enter a valid email";
    if (!form.password)            e.password = "Password is required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const valSignup = () => {
    const e = {};
    if (!form.name.trim())        e.name = "Name is required";
    if (!form.email.includes("@"))e.email = "Enter a valid email";
    if (form.password.length < 6) e.password = "Min 6 characters";
    if (!form.dob)                e.dob = "Required";
    if (!form.gender)             e.gender = "Required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0f", display:"flex", alignItems:"center", justifyContent:"center", padding:24, position:"relative", overflow:"hidden", fontFamily:"'Syne',sans-serif" }}>
      <style>{`
        .auth-card { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.09); border-radius:26px; padding:38px 34px; width:100%; max-width:460px; position:relative; z-index:2; backdrop-filter:blur(20px); }
        .show-pass { position:absolute; right:13px; top:50%; transform:translateY(-50%); background:none; border:none; color:rgba(240,237,232,.4); cursor:pointer; font-size:.78rem; font-family:'DM Sans',sans-serif; }
        .show-pass:hover { color:#e8ff47; }
        .social-btn { width:100%; background:rgba(255,255,255,.05); color:#f0ede8; border:1px solid rgba(255,255,255,.1); padding:12px; font-family:'DM Sans',sans-serif; font-size:.86rem; cursor:pointer; border-radius:11px; transition:all .2s; display:flex; align-items:center; justify-content:center; gap:10px; }
        .social-btn:hover { border-color:rgba(255,255,255,.22); background:rgba(255,255,255,.08); }
        .divrow { display:flex; align-items:center; gap:12px; margin:16px 0; }
        .divrow span { height:1px; flex:1; background:rgba(255,255,255,.08); }
        .divrow p { font-family:'DM Sans',sans-serif; font-size:.72rem; color:rgba(240,237,232,.3); }
        .link-btn { background:none; border:none; color:#e8ff47; font-family:'Syne',sans-serif; font-weight:600; font-size:inherit; cursor:pointer; text-decoration:underline; text-underline-offset:3px; }
        .step-dot { width:27px; height:27px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.74rem; font-weight:700; }
        .tab-pair { display:flex; background:rgba(255,255,255,.05); border-radius:11px; padding:3px; margin-bottom:24px; }
        .tab-pair button { flex:1; padding:9px; border:none; border-radius:9px; font-family:'Syne',sans-serif; font-weight:600; font-size:.84rem; cursor:pointer; transition:all .2s; }
      `}</style>

      {/* Background orbs */}
      <div className="glow-orb" style={{ width:500, height:500, background:"rgba(232,255,71,.06)", top:"-10%", left:"-15%", position:"fixed" }} />
      <div className="glow-orb" style={{ width:400, height:400, background:"rgba(120,80,255,.08)", bottom:"-10%", right:"-10%", position:"fixed" }} />

      {/* Logo */}
      <div style={{ position:"fixed", top:22, left:30, zIndex:10, cursor:"pointer" }} onClick={() => setScreen("landing")}>
        <Logo />
      </div>

      {/* ── LOGIN ── */}
      {page === "login" && (
        <div className="auth-card">
          <div className="tab-pair">
            <button style={{ background:"rgba(232,255,71,.12)", color:"#e8ff47" }}>Log in</button>
            <button style={{ background:"transparent", color:"rgba(240,237,232,.4)" }} onClick={() => { setPage("signup"); setErrors({}); }}>Sign up</button>
          </div>
          <h1 style={{ fontSize:"1.8rem", fontWeight:800, letterSpacing:"-.03em", marginBottom:6 }}>Welcome back</h1>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".86rem", color:"rgba(240,237,232,.45)", marginBottom:22 }}>
            New here? <button className="link-btn" onClick={() => { setPage("signup"); setErrors({}); }}>Create account</button>
          </p>
          <button className="social-btn" style={{ marginBottom:4 }}>
            <span style={{ fontWeight:700, fontSize:".9rem" }}>G</span> Continue with Google
          </button>
          <div className="divrow"><span /><p>or continue with email</p><span /></div>
          <div style={{ display:"flex", flexDirection:"column", gap:13, marginBottom:8 }}>
            <div>
              <label className="input-label">Email</label>
              <input className="input-field" name="email" type="email" placeholder="you@email.com" value={form.email} onChange={hc} />
              {errors.email && <span className="error-msg">⚠ {errors.email}</span>}
            </div>
            <div>
              <label className="input-label">Password</label>
              <div style={{ position:"relative" }}>
                <input className="input-field" name="password" type={showPass ? "text" : "password"} placeholder="••••••••" value={form.password} onChange={hc} style={{ paddingRight:60 }} />
                <button className="show-pass" onClick={() => setShowPass(!showPass)}>{showPass ? "Hide" : "Show"}</button>
              </div>
              {errors.password && <span className="error-msg">⚠ {errors.password}</span>}
            </div>
          </div>
          <div style={{ textAlign:"right", marginBottom:8 }}>
            <button className="link-btn" style={{ fontSize:".78rem", color:"rgba(240,237,232,.38)" }}>Forgot password?</button>
          </div>
          <button className="btn-primary" style={{ width:"100%" }} onClick={() => { if (valLogin()) onLogin({ name:"You", points:340 }); }}>
            Log in →
          </button>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:"rgba(240,237,232,.22)", textAlign:"center", marginTop:14, lineHeight:1.6 }}>
            By continuing you agree to our Terms &amp; Privacy Policy.
          </p>
        </div>
      )}

      {/* ── SIGN UP STEP 1 ── */}
      {page === "signup" && (
        <div className="auth-card">
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:22 }}>
            <div className="step-dot" style={{ background:"#e8ff47", color:"#0b0b10" }}>1</div>
            <div style={{ flex:1, height:2, background:"rgba(255,255,255,.08)", borderRadius:2 }}>
              <div style={{ width:"50%", height:"100%", background:"#e8ff47", borderRadius:2 }} />
            </div>
            <div className="step-dot" style={{ background:"rgba(255,255,255,.08)", color:"rgba(240,237,232,.3)" }}>2</div>
          </div>
          <h1 style={{ fontSize:"1.8rem", fontWeight:800, letterSpacing:"-.03em", marginBottom:6 }}>Join Sparq</h1>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".86rem", color:"rgba(240,237,232,.45)", marginBottom:22 }}>
            Already have an account? <button className="link-btn" onClick={() => { setPage("login"); setErrors({}); }}>Log in</button>
          </p>
          <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
            <div>
              <label className="input-label">Full name</label>
              <input className="input-field" name="name" placeholder="Your name" value={form.name} onChange={hc} />
              {errors.name && <span className="error-msg">⚠ {errors.name}</span>}
            </div>
            <div>
              <label className="input-label">Email</label>
              <input className="input-field" name="email" type="email" placeholder="you@email.com" value={form.email} onChange={hc} />
              {errors.email && <span className="error-msg">⚠ {errors.email}</span>}
            </div>
            <div>
              <label className="input-label">Password</label>
              <div style={{ position:"relative" }}>
                <input className="input-field" name="password" type={showPass ? "text" : "password"} placeholder="Min. 6 characters" value={form.password} onChange={hc} style={{ paddingRight:60 }} />
                <button className="show-pass" onClick={() => setShowPass(!showPass)}>{showPass ? "Hide" : "Show"}</button>
              </div>
              {errors.password && <span className="error-msg">⚠ {errors.password}</span>}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:11 }}>
              <div>
                <label className="input-label">Date of birth</label>
                <input className="input-field" name="dob" type="date" value={form.dob} onChange={hc} />
                {errors.dob && <span className="error-msg">⚠ {errors.dob}</span>}
              </div>
              <div>
                <label className="input-label">Gender</label>
                <select className="input-field" name="gender" value={form.gender} onChange={hc}>
                  <option value="">Select...</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Non-binary</option>
                  <option>Other</option>
                </select>
                {errors.gender && <span className="error-msg">⚠ {errors.gender}</span>}
              </div>
            </div>
          </div>
          <button className="btn-primary" style={{ width:"100%", marginTop:18 }} onClick={() => { if (valSignup()) setPage("step2"); }}>
            Continue →
          </button>
        </div>
      )}

      {/* ── SIGN UP STEP 2 — INTERESTS ── */}
      {page === "step2" && (
        <div className="auth-card" style={{ maxWidth:500 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:22 }}>
            <div className="step-dot" style={{ background:"rgba(232,255,71,.2)", color:"#e8ff47", border:"1px solid rgba(232,255,71,.4)" }}>✓</div>
            <div style={{ flex:1, height:2, background:"#e8ff47", borderRadius:2 }} />
            <div className="step-dot" style={{ background:"#e8ff47", color:"#0b0b10" }}>2</div>
          </div>
          <h1 style={{ fontSize:"1.8rem", fontWeight:800, letterSpacing:"-.03em", marginBottom:6 }}>Pick your interests</h1>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".86rem", color:"rgba(240,237,232,.45)", marginBottom:22 }}>
            Select at least 3 — we'll use these to find your best matches
          </p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:22 }}>
            {INTERESTS_LIST.map(item => (
              <button key={item} className={`interest-tag ${selInt.includes(item) ? "active" : ""}`} onClick={() => toggleInt(item)}>
                {item}
              </button>
            ))}
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.4)" }}>
              {selInt.length} selected {selInt.length < 3 && <span style={{ color:"#ff6b6b" }}>(min. 3)</span>}
            </p>
            {selInt.length >= 3 && <span style={{ fontSize:".76rem", color:"#e8ff47", fontWeight:600 }}>✓ Good to go!</span>}
          </div>
          <button className="btn-primary" style={{ width:"100%", opacity:selInt.length < 3 ? .4 : 1 }} disabled={selInt.length < 3} onClick={() => onLogin({ name:form.name, points:15 })}>
            Create my profile →
          </button>
          <button style={{ background:"none", border:"none", color:"rgba(240,237,232,.35)", fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", cursor:"pointer", width:"100%", marginTop:11, textAlign:"center" }} onClick={() => setPage("signup")}>
            ← Back
          </button>
        </div>
      )}
    </div>
  );
};

export default Auth;
