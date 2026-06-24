// src/components/Dashboard.jsx
import React, { useState, useMemo } from 'react';
import { Toast } from './Shared';
import { ALL_BROWSE } from '../data/appData';
import SearchFilters from './SearchFilters';

const Dashboard = ({ setScreen, setActiveChat, points, setPoints }) => {
  const [likedIds,     setLikedIds]     = useState([]);
  const [passedIds,    setPassedIds]    = useState([]);
  const [superIds,     setSuperIds]     = useState([]);
  const [search,       setSearch]       = useState("");
  const [toast,        setToast]        = useState(null);
  const [filtersOpen,  setFiltersOpen]  = useState(false);
  const [activeFilters,setActiveFilters]= useState(null); // null = no filters applied

  const showToast = (msg, color) => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2200);
  };

  // Apply all filters
  const visible = useMemo(() => {
    return ALL_BROWSE.filter(m => {
      if (passedIds.includes(m.id)) return false;

      // Search
      if (search && !m.name.toLowerCase().includes(search.toLowerCase())
        && !m.interests.some(i => i.toLowerCase().includes(search.toLowerCase()))) return false;

      if (!activeFilters) return true;

      // Online only
      if (activeFilters.onlineOnly && !m.online) return false;

      // Age range
      if (m.age && (m.age < activeFilters.ageMin || m.age > activeFilters.ageMax)) return false;

      // Location
      if (activeFilters.location !== "Anywhere" && m.location !== activeFilters.location) return false;

      // Match %
      if (m.match < activeFilters.matchMin) return false;

      // Interests
      if (activeFilters.interests.length > 0 && !activeFilters.interests.some(i => m.interests.includes(i))) return false;

      return true;
    }).sort((a, b) => {
      if (!activeFilters) return b.match - a.match;
      if (activeFilters.sortBy === "newest") return b.id - a.id;
      if (activeFilters.sortBy === "active") return (b.online ? 1 : 0) - (a.online ? 1 : 0);
      return b.match - a.match;
    });
  }, [passedIds, search, activeFilters]);

  const activeFilterCount = activeFilters ? [
    activeFilters.ageMin !== 18 || activeFilters.ageMax !== 45,
    activeFilters.onlineOnly,
    activeFilters.location !== "Anywhere",
    activeFilters.matchMin !== 50,
    activeFilters.interests.length > 0,
    activeFilters.genders.length > 0,
    activeFilters.sortBy !== "match",
  ].filter(Boolean).length : 0;

  const handleLike = m => {
    if (likedIds.includes(m.id)) { setLikedIds(p => p.filter(i => i !== m.id)); return; }
    setLikedIds(p => [...p, m.id]);
    setPoints(10);
    showToast(`❤️ Liked ${m.name}! +10 pts`, "#ff6482");
  };

  const handleSuper = m => {
    if (superIds.includes(m.id)) return;
    setSuperIds(p => [...p, m.id]);
    setPoints(5);
    showToast(`⚡ Super liked ${m.name}! +5 pts`, "#c4b9ff");
  };

  return (
    <div style={{ marginLeft:68, minHeight:"100vh", padding:"26px 22px", background:"#0b0b10", fontFamily:"'Syne',sans-serif" }}>
      {toast && <Toast msg={toast.msg} color={toast.color} />}

      <SearchFilters
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        onApply={f => setActiveFilters(f)}
        resultCount={visible.length}
      />

      {/* Header */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:22, flexWrap:"wrap", gap:12 }}>
        <div>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.35)", marginBottom:4, letterSpacing:".07em", textTransform:"uppercase" }}>Browse Matches</p>
          <h1 style={{ fontSize:"1.9rem", fontWeight:800, letterSpacing:"-.03em" }}>Your Matches</h1>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.4)", marginTop:4 }}>
            {visible.length} people match your vibe today
          </p>
        </div>
        <div style={{ display:"flex", gap:9 }}>
          {[
            { l:"Liked",  v:likedIds.length },
            { l:"Points", v:points          },
            { l:"Online", v:ALL_BROWSE.filter(m => m.online).length },
          ].map(s => (
            <div key={s.l} style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.07)", borderRadius:11, padding:"11px 14px", textAlign:"center" }}>
              <p style={{ fontSize:"1.1rem", fontWeight:800 }}>{s.v}</p>
              <p style={{ fontSize:".63rem", color:"rgba(240,237,232,.35)", fontFamily:"'DM Sans',sans-serif", marginTop:1, letterSpacing:".05em" }}>{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Search + Filter bar */}
      <div style={{ display:"flex", gap:10, marginBottom:20 }}>
        <div style={{ position:"relative", flex:1 }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"rgba(240,237,232,.3)", fontSize:".88rem" }}>🔍</span>
          <input
            style={{ width:"100%", background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,255,255,.08)", borderRadius:11, padding:"10px 14px 10px 38px", color:"#f0ede8", fontFamily:"'DM Sans',sans-serif", fontSize:".86rem", outline:"none" }}
            placeholder="Search by name or interest..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Filter button */}
        <button
          onClick={() => setFiltersOpen(true)}
          style={{
            padding:"10px 18px", borderRadius:11, cursor:"pointer",
            border: activeFilterCount > 0 ? "1px solid #e8ff47" : "1px solid rgba(255,255,255,.12)",
            background: activeFilterCount > 0 ? "rgba(232,255,71,.1)" : "rgba(255,255,255,.05)",
            color: activeFilterCount > 0 ? "#e8ff47" : "rgba(240,237,232,.7)",
            fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:".82rem",
            display:"flex", alignItems:"center", gap:7, transition:"all .2s", flexShrink:0,
          }}
        >
          <span>⚙</span>
          Filters
          {activeFilterCount > 0 && (
            <span style={{ background:"#e8ff47", color:"#0b0b10", borderRadius:100, padding:"1px 7px", fontSize:".66rem", fontWeight:800 }}>
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Clear filters */}
        {activeFilterCount > 0 && (
          <button
            onClick={() => setActiveFilters(null)}
            style={{ padding:"10px 14px", borderRadius:11, cursor:"pointer", border:"1px solid rgba(255,100,130,.2)", background:"rgba(255,100,130,.08)", color:"#ff6482", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".78rem", flexShrink:0, transition:"all .2s" }}
          >
            Clear ✕
          </button>
        )}
      </div>

      {/* Active filter pills */}
      {activeFilters && activeFilterCount > 0 && (
        <div style={{ display:"flex", gap:7, flexWrap:"wrap", marginBottom:16 }}>
          {activeFilters.onlineOnly     && <FilterPill label="Online only"                             onRemove={() => setActiveFilters(f => ({...f, onlineOnly:false}))} />}
          {activeFilters.location !== "Anywhere" && <FilterPill label={`📍 ${activeFilters.location}`} onRemove={() => setActiveFilters(f => ({...f, location:"Anywhere"}))} />}
          {(activeFilters.ageMin !== 18 || activeFilters.ageMax !== 45) && <FilterPill label={`Age ${activeFilters.ageMin}–${activeFilters.ageMax}`} onRemove={() => setActiveFilters(f => ({...f, ageMin:18, ageMax:45}))} />}
          {activeFilters.matchMin !== 50 && <FilterPill label={`${activeFilters.matchMin}%+ match`}   onRemove={() => setActiveFilters(f => ({...f, matchMin:50}))} />}
          {activeFilters.interests.map(i => <FilterPill key={i} label={i}                             onRemove={() => setActiveFilters(f => ({...f, interests:f.interests.filter(x=>x!==i)}))} />)}
          {activeFilters.sortBy !== "match" && <FilterPill label={`Sort: ${activeFilters.sortBy}`}    onRemove={() => setActiveFilters(f => ({...f, sortBy:"match"}))} />}
        </div>
      )}

      {/* AI suggestions banner */}
      <div
        onClick={() => setScreen("suggestions")}
        style={{ background:"linear-gradient(135deg,rgba(232,255,71,.08),rgba(124,111,255,.06))", border:"1px solid rgba(232,255,71,.18)", borderRadius:14, padding:"14px 18px", marginBottom:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, transition:"border-color .2s" }}
        onMouseEnter={e => e.currentTarget.style.borderColor="rgba(232,255,71,.4)"}
        onMouseLeave={e => e.currentTarget.style.borderColor="rgba(232,255,71,.18)"}
      >
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:38, height:38, borderRadius:10, background:"rgba(232,255,71,.12)", border:"1px solid rgba(232,255,71,.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1rem", flexShrink:0 }}>✦</div>
          <div>
            <p style={{ fontWeight:700, fontSize:".86rem", marginBottom:2 }}>AI Match Suggestions</p>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", color:"rgba(240,237,232,.45)" }}>See who Sparq AI thinks you'll click with today</p>
          </div>
        </div>
        <span style={{ color:"#e8ff47", fontSize:".82rem", fontWeight:700, flexShrink:0 }}>View →</span>
      </div>

      {/* Results */}
      {visible.length === 0 ? (
        <div style={{ textAlign:"center", padding:"80px 0" }}>
          <p style={{ fontSize:"2.5rem", marginBottom:12 }}>🔍</p>
          <p style={{ fontWeight:700, marginBottom:8 }}>No matches found</p>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".85rem", color:"rgba(240,237,232,.4)", marginBottom:20 }}>
            Try adjusting your filters or search
          </p>
          <button
            className="btn-primary"
            onClick={() => { setActiveFilters(null); setSearch(""); }}
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))", gap:13 }}>
          {visible.map(m => (
            <div key={m.id} style={{ background:"rgba(255,255,255,.035)", border:`1px solid ${likedIds.includes(m.id) ? "rgba(255,100,130,.4)" : superIds.includes(m.id) ? "rgba(124,111,255,.5)" : "rgba(255,255,255,.07)"}`, borderRadius:16, overflow:"hidden", transition:"transform .25s, border-color .25s" }}
              onMouseEnter={e => e.currentTarget.style.transform="translateY(-3px)"}
              onMouseLeave={e => e.currentTarget.style.transform="translateY(0)"}
            >
              <div style={{ background:m.bg, height:115, display:"flex", alignItems:"center", justifyContent:"center", position:"relative" }}>
                <span style={{ fontSize:"2.8rem" }}>{m.emoji}</span>
                {m.online && <div style={{ position:"absolute", top:9, right:9, background:"#4ade80", borderRadius:100, padding:"2px 8px", fontSize:".6rem", fontWeight:700, color:"#0b0b10" }}>ONLINE</div>}
                {likedIds.includes(m.id) && <div style={{ position:"absolute", top:9, left:9, background:"#ff6482", borderRadius:100, padding:"2px 8px", fontSize:".6rem", fontWeight:700, color:"#fff" }}>❤ LIKED</div>}
                <div style={{ position:"absolute", bottom:7, right:9, background:"rgba(10,10,15,.85)", borderRadius:7, padding:"3px 8px", backdropFilter:"blur(8px)" }}>
                  <span style={{ fontWeight:800, fontSize:".76rem", color:m.match>=90 ? "#e8ff47" : m.match>=85 ? "#c4b9ff" : "#f0ede8" }}>{m.match}%</span>
                </div>
              </div>
              <div style={{ padding:"13px 13px 11px" }}>
                <p style={{ fontWeight:700, fontSize:".9rem", marginBottom:2 }}>{m.name}, {m.age}</p>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".7rem", color:"rgba(240,237,232,.4)", marginBottom:9 }}>📍 {m.location}</p>
                <div style={{ display:"flex", flexWrap:"wrap", gap:4, marginBottom:11 }}>
                  {m.interests.slice(0,3).map(i => (
                    <span key={i} style={{ padding:"2px 8px", borderRadius:100, fontSize:".66rem", fontWeight:600, background:m.mutualInterests.includes(i) ? "rgba(232,255,71,.12)" : "rgba(255,255,255,.07)", color:m.mutualInterests.includes(i) ? "#e8ff47" : "rgba(240,237,232,.6)", border:m.mutualInterests.includes(i) ? "1px solid rgba(232,255,71,.2)" : "none" }}>
                      {i}
                    </span>
                  ))}
                </div>
                <div style={{ display:"flex", gap:5 }}>
                  <button onClick={() => setPassedIds(p => [...p, m.id])} style={{ width:32, height:32, borderRadius:"50%", border:"1px solid rgba(255,255,255,.1)", background:"rgba(255,255,255,.05)", cursor:"pointer", fontSize:".85rem", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>✕</button>
                  <button onClick={() => handleLike(m)} style={{ width:32, height:32, borderRadius:"50%", border:`1px solid ${likedIds.includes(m.id) ? "#ff6482" : "rgba(255,255,255,.1)"}`, background:likedIds.includes(m.id) ? "rgba(255,100,130,.2)" : "rgba(255,255,255,.05)", cursor:"pointer", fontSize:".85rem", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    {likedIds.includes(m.id) ? "❤️" : "♡"}
                  </button>
                  <button onClick={() => handleSuper(m)} style={{ width:32, height:32, borderRadius:"50%", border:"1px solid rgba(255,255,255,.1)", background:"rgba(255,255,255,.05)", cursor:"pointer", fontSize:".85rem", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>⚡</button>
                  <button onClick={() => { setActiveChat(m); setScreen("chat"); }} style={{ flex:1, borderRadius:8, border:"1px solid rgba(232,255,71,.28)", background:"rgba(232,255,71,.06)", cursor:"pointer", fontSize:".7rem", fontFamily:"'Syne',sans-serif", fontWeight:700, color:"rgba(232,255,71,.9)", transition:"all .18s" }}>
                    Chat →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Active filter pill ────────────────────────────────────────────────────────
const FilterPill = ({ label, onRemove }) => (
  <div style={{ display:"flex", alignItems:"center", gap:6, background:"rgba(232,255,71,.08)", border:"1px solid rgba(232,255,71,.2)", borderRadius:100, padding:"4px 10px 4px 12px", fontSize:".72rem", fontWeight:600, color:"#e8ff47", fontFamily:"'Syne',sans-serif" }}>
    {label}
    <button onClick={onRemove} style={{ background:"rgba(232,255,71,.15)", border:"none", borderRadius:"50%", width:16, height:16, cursor:"pointer", color:"#e8ff47", fontSize:".6rem", display:"flex", alignItems:"center", justifyContent:"center", padding:0 }}>✕</button>
  </div>
);

export default Dashboard;
