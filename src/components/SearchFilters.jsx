// src/components/SearchFilters.jsx
// Slide-out filter panel — drop it into Dashboard

import React, { useState } from 'react';
import { INTERESTS_LIST } from '../data/appData';

const LOCATIONS = [
  "Anywhere", "Lagos, NG", "Accra, GH", "London, UK",
  "New York, US", "Toronto, CA", "Madrid, ES", "Mumbai, IN",
  "Tokyo, JP", "Milan, IT", "Dubai, UAE", "Paris, FR",
];

const DEFAULT_FILTERS = {
  ageMin:       18,
  ageMax:       45,
  onlineOnly:   false,
  location:     "Anywhere",
  maxDistance:  100,
  interests:    [],
  matchMin:     50,
  genders:      [],
  sortBy:       "match", // match | newest | active
};

// ── Range slider ──────────────────────────────────────────────────────────────
const RangeSlider = ({ label, min, max, valueMin, valueMax, onChange, unit="" }) => {
  const pctMin = ((valueMin - min) / (max - min)) * 100;
  const pctMax = ((valueMax - min) / (max - min)) * 100;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
        <label style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.6)", fontWeight:500 }}>{label}</label>
        <span style={{ fontFamily:"'Syne',sans-serif", fontSize:".82rem", fontWeight:700, color:"#e8ff47" }}>
          {valueMin}{unit} – {valueMax}{unit}
        </span>
      </div>
      <div style={{ position:"relative", height:20, display:"flex", alignItems:"center" }}>
        {/* Track */}
        <div style={{ position:"absolute", left:0, right:0, height:4, background:"rgba(255,255,255,.1)", borderRadius:2 }} />
        {/* Active range */}
        <div style={{ position:"absolute", left:`${pctMin}%`, right:`${100-pctMax}%`, height:4, background:"#e8ff47", borderRadius:2 }} />
        {/* Min thumb */}
        <input type="range" min={min} max={max} value={valueMin}
          onChange={e => onChange(Math.min(+e.target.value, valueMax - 1), valueMax)}
          style={{ position:"absolute", width:"100%", appearance:"none", background:"transparent", cursor:"pointer", zIndex:2 }}
        />
        {/* Max thumb */}
        <input type="range" min={min} max={max} value={valueMax}
          onChange={e => onChange(valueMin, Math.max(+e.target.value, valueMin + 1))}
          style={{ position:"absolute", width:"100%", appearance:"none", background:"transparent", cursor:"pointer", zIndex:3 }}
        />
      </div>
    </div>
  );
};

// ── Single slider ─────────────────────────────────────────────────────────────
const Slider = ({ label, min, max, value, onChange, unit="" }) => {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
        <label style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.6)", fontWeight:500 }}>{label}</label>
        <span style={{ fontFamily:"'Syne',sans-serif", fontSize:".82rem", fontWeight:700, color:"#e8ff47" }}>
          {value === max ? `${max}${unit}+` : `${value}${unit}`}
        </span>
      </div>
      <div style={{ position:"relative", height:20, display:"flex", alignItems:"center" }}>
        <div style={{ position:"absolute", left:0, right:0, height:4, background:"rgba(255,255,255,.1)", borderRadius:2 }} />
        <div style={{ position:"absolute", left:0, width:`${pct}%`, height:4, background:"#e8ff47", borderRadius:2 }} />
        <input type="range" min={min} max={max} value={value}
          onChange={e => onChange(+e.target.value)}
          style={{ position:"absolute", width:"100%", appearance:"none", background:"transparent", cursor:"pointer" }}
        />
      </div>
    </div>
  );
};

// ── Toggle chip ───────────────────────────────────────────────────────────────
const Chip = ({ label, active, onClick, color="#e8ff47" }) => (
  <button onClick={onClick} style={{
    padding:"7px 14px", borderRadius:100, fontSize:".76rem", fontWeight:600,
    cursor:"pointer", border:`1px solid ${active ? color : "rgba(255,255,255,.12)"}`,
    background: active ? `${color}18` : "rgba(255,255,255,.04)",
    color: active ? color : "rgba(240,237,232,.5)",
    fontFamily:"'Syne',sans-serif", transition:"all .18s", whiteSpace:"nowrap",
  }}>
    {label}
  </button>
);

// ── Section header ────────────────────────────────────────────────────────────
const Section = ({ title, children }) => (
  <div style={{ marginBottom:26 }}>
    <p style={{ fontWeight:700, fontSize:".82rem", letterSpacing:".06em", textTransform:"uppercase", color:"rgba(240,237,232,.4)", marginBottom:14, fontFamily:"'Syne',sans-serif" }}>
      {title}
    </p>
    {children}
  </div>
);

// ── Main panel ────────────────────────────────────────────────────────────────
const SearchFilters = ({ open, onClose, onApply, resultCount = 0 }) => {
  const [filters,   setFilters]   = useState(DEFAULT_FILTERS);
  const [interestSearch, setInterestSearch] = useState("");

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val }));

  const toggleInterest = item =>
    setFilters(f => ({
      ...f,
      interests: f.interests.includes(item)
        ? f.interests.filter(i => i !== item)
        : [...f.interests, item],
    }));

  const toggleGender = g =>
    setFilters(f => ({
      ...f,
      genders: f.genders.includes(g)
        ? f.genders.filter(x => x !== g)
        : [...f.genders, g],
    }));

  const activeFilterCount = [
    filters.ageMin !== 18 || filters.ageMax !== 45,
    filters.onlineOnly,
    filters.location !== "Anywhere",
    filters.maxDistance !== 100,
    filters.interests.length > 0,
    filters.matchMin !== 50,
    filters.genders.length > 0,
    filters.sortBy !== "match",
  ].filter(Boolean).length;

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setInterestSearch("");
  };

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const filteredInterests = INTERESTS_LIST.filter(i =>
    i.toLowerCase().includes(interestSearch.toLowerCase())
  );

  if (!open) return null;

  return (
    <>
      <style>{`
        input[type=range]::-webkit-slider-thumb { appearance:none; width:18px; height:18px; border-radius:50%; background:#e8ff47; cursor:pointer; border:2px solid #0b0b10; box-shadow:0 0 0 2px rgba(232,255,71,.3); }
        input[type=range]::-moz-range-thumb { width:18px; height:18px; border-radius:50%; background:#e8ff47; cursor:pointer; border:2px solid #0b0b10; }
        .f-select { width:100%; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); border-radius:11px; padding:11px 14px; color:#f0ede8; font-family:'DM Sans',sans-serif; font-size:.88rem; outline:none; appearance:none; cursor:pointer; }
        .f-select:focus { border-color:#e8ff47; }
        .f-select option { background:#16161f; }
        .f-search { width:100%; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); border-radius:10px; padding:9px 14px; color:#f0ede8; font-family:'DM Sans',sans-serif; font-size:.82rem; outline:none; margin-bottom:10px; }
        .f-search:focus { border-color:rgba(232,255,71,.4); }
        .f-search::placeholder { color:rgba(240,237,232,.28); }
        .toggle-row { display:flex; align-items:center; justify-content:space-between; padding:10px 0; }
        .toggle { width:44px; height:24px; border-radius:100px; border:none; cursor:pointer; position:relative; transition:background .2s; flex-shrink:0; }
        .toggle-knob { width:18px; height:18px; border-radius:50%; background:#fff; position:absolute; top:3px; transition:left .2s; }
        @keyframes slideInRight { from { transform:translateX(100%); opacity:0; } to { transform:translateX(0); opacity:1; } }
        @keyframes fadeInBg { from { opacity:0; } to { opacity:1; } }
      `}</style>

      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.6)", zIndex:200, animation:"fadeInBg .25s ease", backdropFilter:"blur(4px)" }}
      />

      {/* Panel */}
      <div style={{
        position:"fixed", top:0, right:0, bottom:0, width:380, maxWidth:"90vw",
        background:"#13131c", borderLeft:"1px solid rgba(255,255,255,.08)",
        zIndex:201, display:"flex", flexDirection:"column",
        animation:"slideInRight .28s ease", fontFamily:"'Syne',sans-serif",
      }}>

        {/* Header */}
        <div style={{ padding:"20px 22px 16px", borderBottom:"1px solid rgba(255,255,255,.07)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <h2 style={{ fontWeight:800, fontSize:"1.15rem", letterSpacing:"-.02em" }}>
              Filters
              {activeFilterCount > 0 && (
                <span style={{ marginLeft:9, background:"#e8ff47", color:"#0b0b10", borderRadius:100, padding:"2px 9px", fontSize:".65rem", fontWeight:800, verticalAlign:"middle" }}>
                  {activeFilterCount} active
                </span>
              )}
            </h2>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.4)", marginTop:2 }}>
              {resultCount} people match
            </p>
          </div>
          <button onClick={onClose} style={{ width:34, height:34, borderRadius:"50%", border:"1px solid rgba(255,255,255,.1)", background:"rgba(255,255,255,.05)", cursor:"pointer", color:"rgba(240,237,232,.6)", fontSize:"1rem", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .18s" }}>
            ✕
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ flex:1, overflowY:"auto", padding:"22px" }}>

          {/* Sort by */}
          <Section title="Sort by">
            <div style={{ display:"flex", gap:8 }}>
              {[
                { id:"match",  label:"Best match" },
                { id:"newest", label:"Newest"     },
                { id:"active", label:"Most active" },
              ].map(s => (
                <Chip key={s.id} label={s.label} active={filters.sortBy === s.id} onClick={() => set("sortBy", s.id)} />
              ))}
            </div>
          </Section>

          {/* Online status */}
          <Section title="Status">
            <div className="toggle-row">
              <div>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".88rem", fontWeight:500 }}>Online only</p>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.38)", marginTop:2 }}>Only show people who are active now</p>
              </div>
              <button className="toggle" style={{ background:filters.onlineOnly ? "#e8ff47":"rgba(255,255,255,.12)" }} onClick={() => set("onlineOnly", !filters.onlineOnly)}>
                <div className="toggle-knob" style={{ left:filters.onlineOnly ? 23:3 }} />
              </button>
            </div>
          </Section>

          {/* Age range */}
          <Section title="Age range">
            <RangeSlider
              label="Age"
              min={18} max={60}
              valueMin={filters.ageMin}
              valueMax={filters.ageMax}
              onChange={(min, max) => setFilters(f => ({ ...f, ageMin:min, ageMax:max }))}
            />
          </Section>

          {/* Location */}
          <Section title="Location">
            <select className="f-select" value={filters.location} onChange={e => set("location", e.target.value)}>
              {LOCATIONS.map(l => <option key={l}>{l}</option>)}
            </select>
            {filters.location !== "Anywhere" && (
              <div style={{ marginTop:14 }}>
                <Slider
                  label="Max distance"
                  min={5} max={100}
                  value={filters.maxDistance}
                  onChange={v => set("maxDistance", v)}
                  unit="km"
                />
              </div>
            )}
          </Section>

          {/* Match % */}
          <Section title="Minimum match %">
            <Slider
              label="Match score"
              min={50} max={99}
              value={filters.matchMin}
              onChange={v => set("matchMin", v)}
              unit="%"
            />
          </Section>

          {/* Gender */}
          <Section title="Show me">
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {["Women","Men","Non-binary","Everyone"].map(g => (
                <Chip
                  key={g} label={g}
                  active={filters.genders.includes(g) || (g==="Everyone" && filters.genders.length===0)}
                  onClick={() => g==="Everyone" ? setFilters(f=>({...f,genders:[]})) : toggleGender(g)}
                />
              ))}
            </div>
          </Section>

          {/* Interests */}
          <Section title={`Interests ${filters.interests.length > 0 ? `(${filters.interests.length} selected)` : ""}`}>
            <input className="f-search" placeholder="Search interests..." value={interestSearch} onChange={e => setInterestSearch(e.target.value)} />
            <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
              {filteredInterests.map(item => (
                <Chip
                  key={item} label={item}
                  active={filters.interests.includes(item)}
                  onClick={() => toggleInterest(item)}
                />
              ))}
            </div>
            {filteredInterests.length === 0 && (
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.3)", textAlign:"center", padding:"12px 0" }}>No interests found</p>
            )}
          </Section>
        </div>

        {/* Footer actions */}
        <div style={{ padding:"16px 22px", borderTop:"1px solid rgba(255,255,255,.07)", display:"flex", gap:10 }}>
          <button
            onClick={handleReset}
            style={{ flex:1, background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,255,255,.1)", borderRadius:12, padding:"13px", cursor:"pointer", color:"rgba(240,237,232,.6)", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".85rem", transition:"all .2s" }}
            onMouseEnter={e => e.currentTarget.style.color="#f0ede8"}
            onMouseLeave={e => e.currentTarget.style.color="rgba(240,237,232,.6)"}
          >
            Reset all
          </button>
          <button
            onClick={handleApply}
            style={{ flex:2, background:"#e8ff47", border:"none", borderRadius:12, padding:"13px", cursor:"pointer", color:"#0b0b10", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".9rem", transition:"transform .2s, box-shadow .2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 6px 20px rgba(232,255,71,.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="none"; }}
          >
            Show {resultCount} results
          </button>
        </div>
      </div>
    </>
  );
};

export default SearchFilters;
