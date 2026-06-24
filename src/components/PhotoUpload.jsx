// src/components/PhotoUpload.jsx
import React, { useState, useRef, useCallback } from 'react';
import { Toast } from './Shared';

const MAX_PHOTOS  = 6;
const MAX_SIZE_MB = 5;

// ── Helpers ───────────────────────────────────────────────────────────────────
const readFile = file =>
  new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload  = e => res(e.target.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });

const validateFile = file => {
  if (!file.type.startsWith("image/")) return "Only image files are allowed.";
  if (file.size > MAX_SIZE_MB * 1024 * 1024) return `Image must be under ${MAX_SIZE_MB}MB.`;
  return null;
};

// ── Photo card (single slot) ──────────────────────────────────────────────────
const PhotoSlot = ({ photo, index, isPrimary, onRemove, onSetPrimary, onDragStart, onDragOver, onDrop, dragging }) => {
  const isEmpty = !photo;

  return (
    <div
      draggable={!isEmpty}
      onDragStart={() => onDragStart(index)}
      onDragOver={e => { e.preventDefault(); onDragOver(index); }}
      onDrop={() => onDrop(index)}
      style={{
        aspectRatio:"3/4",
        borderRadius:16,
        border: isEmpty
          ? "2px dashed rgba(255,255,255,.15)"
          : isPrimary
            ? "2px solid #e8ff47"
            : "2px solid rgba(255,255,255,.1)",
        background: isEmpty ? "rgba(255,255,255,.03)" : "transparent",
        position:"relative",
        overflow:"hidden",
        transition:"border-color .22s, transform .22s, opacity .22s",
        cursor: isEmpty ? "default" : "grab",
        opacity: dragging === index ? .5 : 1,
        transform: dragging === index ? "scale(.97)" : "scale(1)",
      }}
    >
      {isEmpty ? (
        <div style={{ height:"100%", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8 }}>
          <span style={{ fontSize:"1.6rem", opacity:.3 }}>📷</span>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.25)", textAlign:"center", lineHeight:1.4 }}>
            {index === 0 ? "Add photo" : `Photo ${index+1}`}
          </p>
        </div>
      ) : (
        <>
          <img src={photo.url} alt={`Photo ${index+1}`} style={{ width:"100%", height:"100%", objectFit:"cover" }} />

          {/* Primary badge */}
          {isPrimary && (
            <div style={{ position:"absolute", top:8, left:8, background:"#e8ff47", color:"#0b0b10", borderRadius:100, padding:"3px 9px", fontSize:".62rem", fontWeight:800, letterSpacing:".04em" }}>
              MAIN
            </div>
          )}

          {/* Hover overlay */}
          <div className="photo-overlay">
            {!isPrimary && (
              <button className="photo-overlay-btn" onClick={() => onSetPrimary(index)} title="Set as main photo">
                ⭐ Set main
              </button>
            )}
            <button className="photo-overlay-btn danger" onClick={() => onRemove(index)} title="Remove photo">
              🗑 Remove
            </button>
          </div>

          {/* Drag handle indicator */}
          <div style={{ position:"absolute", bottom:8, right:8, background:"rgba(0,0,0,.5)", borderRadius:6, padding:"3px 6px", fontSize:".6rem", color:"rgba(255,255,255,.5)" }}>
            ⠿ drag
          </div>
        </>
      )}
    </div>
  );
};

// ── Crop modal ────────────────────────────────────────────────────────────────
const CropModal = ({ src, onConfirm, onCancel }) => {
  // Simple crop UI — shows the image with aspect ratio options
  const [aspect, setAspect] = useState("3/4");

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.85)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:24, backdropFilter:"blur(8px)" }}>
      <div style={{ background:"#16161f", border:"1px solid rgba(255,255,255,.1)", borderRadius:22, padding:28, maxWidth:480, width:"100%", animation:"popIn .25s ease" }}>
        <h3 style={{ fontWeight:800, fontSize:"1.1rem", marginBottom:6 }}>Adjust photo</h3>
        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", color:"rgba(240,237,232,.45)", marginBottom:20 }}>Choose how your photo will appear on your profile</p>

        {/* Preview */}
        <div style={{ borderRadius:14, overflow:"hidden", marginBottom:18, background:"#0b0b10", display:"flex", alignItems:"center", justifyContent:"center", minHeight:260 }}>
          <img
            src={src}
            alt="preview"
            style={{
              maxWidth:"100%",
              maxHeight:300,
              objectFit:"cover",
              aspectRatio:aspect,
              borderRadius:10,
            }}
          />
        </div>

        {/* Aspect ratio picker */}
        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".74rem", color:"rgba(240,237,232,.4)", marginBottom:10, letterSpacing:".06em", textTransform:"uppercase", fontWeight:600 }}>Crop style</p>
        <div style={{ display:"flex", gap:9, marginBottom:22 }}>
          {[
            { label:"Portrait", value:"3/4",  icon:"▬" },
            { label:"Square",   value:"1/1",  icon:"■" },
            { label:"Wide",     value:"16/9", icon:"▬" },
          ].map(a => (
            <button
              key={a.value}
              onClick={() => setAspect(a.value)}
              style={{
                flex:1, padding:"10px 8px",
                border:`1px solid ${aspect===a.value ? "#e8ff47":"rgba(255,255,255,.1)"}`,
                background: aspect===a.value ? "rgba(232,255,71,.1)":"rgba(255,255,255,.04)",
                borderRadius:10, cursor:"pointer",
                color: aspect===a.value ? "#e8ff47":"rgba(240,237,232,.5)",
                fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:".76rem",
                transition:"all .18s",
              }}
            >
              {a.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display:"flex", gap:10 }}>
          <button className="btn-ghost" style={{ flex:1 }} onClick={onCancel}>Cancel</button>
          <button className="btn-primary" style={{ flex:1 }} onClick={() => onConfirm(src, aspect)}>
            Use this photo ✓
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main PhotoUpload component ────────────────────────────────────────────────
const PhotoUpload = ({ setScreen, onSave }) => {
  const [photos,       setPhotos]       = useState(Array(MAX_PHOTOS).fill(null));
  const [primaryIndex, setPrimaryIndex] = useState(0);
  const [dragging,     setDragging]     = useState(null);
  const [dragOver,     setDragOver]     = useState(null);
  const [cropSrc,      setCropSrc]      = useState(null);
  const [cropSlot,     setCropSlot]     = useState(null);
  const [toast,        setToast]        = useState(null);
  const [saving,       setSaving]       = useState(false);
  const [dropActive,   setDropActive]   = useState(false);
  const fileRef = useRef(null);

  const showToast = (msg, color = "#e8ff47") => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2500);
  };

  const filledCount = photos.filter(Boolean).length;

  // ── File input handler ────────────────────────────────────────────────────
  const handleFiles = useCallback(async files => {
    const fileArr = Array.from(files);
    let slot = photos.findIndex(p => !p);
    if (slot === -1) { showToast(`Max ${MAX_PHOTOS} photos allowed`, "#ff6b6b"); return; }

    for (const file of fileArr) {
      const err = validateFile(file);
      if (err) { showToast(err, "#ff6b6b"); continue; }
      if (slot >= MAX_PHOTOS) { showToast(`Max ${MAX_PHOTOS} photos allowed`, "#ff6b6b"); break; }
      const url = await readFile(file);
      setCropSrc(url);
      setCropSlot(slot);
      return; // open crop for first valid file
    }
  }, [photos]);

  const handleInputChange = e => handleFiles(e.target.files);

  // ── Drag-and-drop from desktop ────────────────────────────────────────────
  const handleDropZone = e => {
    e.preventDefault();
    setDropActive(false);
    handleFiles(e.dataTransfer.files);
  };

  // ── Crop confirm ──────────────────────────────────────────────────────────
  const handleCropConfirm = (url, aspect) => {
    setPhotos(prev => {
      const next = [...prev];
      next[cropSlot] = { url, aspect };
      return next;
    });
    // Set as primary if it's the first photo
    if (cropSlot === 0 || photos.filter(Boolean).length === 0) setPrimaryIndex(cropSlot);
    setCropSrc(null);
    setCropSlot(null);
    showToast("Photo added! ✓");
  };

  // ── Remove photo ──────────────────────────────────────────────────────────
  const handleRemove = index => {
    setPhotos(prev => {
      const next = [...prev];
      next[index] = null;
      // Shift remaining photos forward
      const filled = next.filter(Boolean);
      return [...filled, ...Array(MAX_PHOTOS - filled.length).fill(null)];
    });
    if (primaryIndex === index) setPrimaryIndex(0);
    showToast("Photo removed", "rgba(240,237,232,.5)");
  };

  // ── Drag to reorder ───────────────────────────────────────────────────────
  const handleDragStart = index => setDragging(index);
  const handleDragOver  = index => setDragOver(index);
  const handleDrop      = index => {
    if (dragging === null || dragging === index) { setDragging(null); setDragOver(null); return; }
    setPhotos(prev => {
      const next = [...prev];
      [next[dragging], next[index]] = [next[index], next[dragging]];
      return next;
    });
    if (primaryIndex === dragging)      setPrimaryIndex(index);
    else if (primaryIndex === index)    setPrimaryIndex(dragging);
    setDragging(null);
    setDragOver(null);
    showToast("Photos reordered");
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (filledCount === 0) { showToast("Add at least one photo", "#ff6b6b"); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate upload
    setSaving(false);
    showToast("Photos saved! 🎉");
    if (onSave) onSave(photos.filter(Boolean), primaryIndex);
    setTimeout(() => setScreen("profile"), 1000);
  };

  return (
    <div style={{ marginLeft:68, minHeight:"100vh", background:"#0b0b10", fontFamily:"'Syne',sans-serif", color:"#f0ede8" }}>
      {toast && <Toast msg={toast.msg} color={toast.color} />}
      {cropSrc && (
        <CropModal
          src={cropSrc}
          onConfirm={handleCropConfirm}
          onCancel={() => { setCropSrc(null); setCropSlot(null); }}
        />
      )}

      <style>{`
        .photo-overlay { position:absolute; inset:0; background:rgba(0,0,0,.6); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; opacity:0; transition:opacity .22s; border-radius:14px; }
        div:hover > .photo-overlay { opacity:1; }
        .photo-overlay-btn { background:rgba(255,255,255,.15); border:1px solid rgba(255,255,255,.25); border-radius:9px; padding:7px 14px; color:#f0ede8; font-family:'Syne',sans-serif; font-weight:600; font-size:.74rem; cursor:pointer; transition:all .18s; width:120px; }
        .photo-overlay-btn:hover { background:rgba(255,255,255,.28); }
        .photo-overlay-btn.danger:hover { background:rgba(255,107,107,.3); border-color:rgba(255,107,107,.5); color:#ff6b6b; }
        .upload-zone { border:2px dashed rgba(255,255,255,.15); border-radius:16px; padding:32px 24px; text-align:center; cursor:pointer; transition:all .22s; }
        .upload-zone:hover, .upload-zone.active { border-color:rgba(232,255,71,.5); background:rgba(232,255,71,.04); }
        .tip-row { display:flex; align-items:flex-start; gap:10px; padding:10px 0; border-bottom:1px solid rgba(255,255,255,.05); }
        .tip-icon { width:32px; height:32px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:.9rem; flex-shrink:0; }
      `}</style>

      <div style={{ maxWidth:700, margin:"0 auto", padding:"28px 22px" }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24, flexWrap:"wrap", gap:12 }}>
          <div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.35)", marginBottom:4, letterSpacing:".07em", textTransform:"uppercase" }}>Profile</p>
            <h1 style={{ fontSize:"1.9rem", fontWeight:800, letterSpacing:"-.03em" }}>My Photos</h1>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", color:"rgba(240,237,232,.4)", marginTop:4 }}>
              {filledCount}/{MAX_PHOTOS} photos added
            </p>
          </div>
          <div style={{ display:"flex", gap:9 }}>
            <button className="btn-ghost" style={{ padding:"9px 18px", fontSize:".8rem" }} onClick={() => setScreen("profile")}>
              Cancel
            </button>
            <button
              className="btn-primary"
              style={{ padding:"10px 22px", fontSize:".85rem", opacity:filledCount===0?.5:1 }}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : `Save photos${filledCount > 0 ? ` (${filledCount})` : ""}`}
            </button>
          </div>
        </div>

        {/* Drop zone / upload button */}
        <div
          className={`upload-zone ${dropActive ? "active" : ""}`}
          style={{ marginBottom:22 }}
          onClick={() => filledCount < MAX_PHOTOS && fileRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDropActive(true); }}
          onDragLeave={() => setDropActive(false)}
          onDrop={handleDropZone}
        >
          <input ref={fileRef} type="file" accept="image/*" multiple style={{ display:"none" }} onChange={handleInputChange} />
          <div style={{ fontSize:"2rem", marginBottom:10 }}>📷</div>
          <p style={{ fontWeight:700, fontSize:".95rem", marginBottom:6 }}>
            {filledCount < MAX_PHOTOS ? "Add photos" : "Photo limit reached"}
          </p>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".82rem", color:"rgba(240,237,232,.4)", lineHeight:1.55 }}>
            {filledCount < MAX_PHOTOS
              ? "Click to browse or drag & drop images here"
              : `Remove a photo to add another (max ${MAX_PHOTOS})`
            }
          </p>
          {filledCount < MAX_PHOTOS && (
            <div style={{ display:"flex", gap:8, justifyContent:"center", marginTop:14 }}>
              {["JPG","PNG","WEBP","GIF"].map(f => (
                <span key={f} style={{ background:"rgba(255,255,255,.07)", borderRadius:6, padding:"2px 8px", fontSize:".66rem", color:"rgba(240,237,232,.4)", fontWeight:600 }}>{f}</span>
              ))}
              <span style={{ background:"rgba(255,255,255,.07)", borderRadius:6, padding:"2px 8px", fontSize:".66rem", color:"rgba(240,237,232,.4)", fontWeight:600 }}>Max 5MB</span>
            </div>
          )}
        </div>

        {/* Photo grid */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:24 }}>
          {photos.map((photo, i) => (
            <PhotoSlot
              key={i}
              photo={photo}
              index={i}
              isPrimary={i === primaryIndex && !!photo}
              onRemove={handleRemove}
              onSetPrimary={setPrimaryIndex}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              dragging={dragging}
            />
          ))}
        </div>

        {/* Progress bar */}
        {filledCount > 0 && (
          <div style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.07)", borderRadius:14, padding:"14px 18px", marginBottom:20 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <p style={{ fontWeight:700, fontSize:".84rem" }}>Photo strength</p>
              <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".76rem", color:"rgba(240,237,232,.4)" }}>
                {filledCount < 3 ? "Add more for better matches" : filledCount < 5 ? "Looking good!" : "Perfect! 🎉"}
              </span>
            </div>
            <div style={{ height:6, background:"rgba(255,255,255,.08)", borderRadius:100, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${(filledCount/MAX_PHOTOS)*100}%`, background:"linear-gradient(90deg,#e8ff47,#c8df27)", borderRadius:100, transition:"width .4s ease" }} />
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", color:"rgba(240,237,232,.3)" }}>{filledCount} of {MAX_PHOTOS} photos</p>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".68rem", color:filledCount>=3 ? "#4ade80":"rgba(240,237,232,.3)" }}>
                {filledCount >= 3 ? "✓ Minimum met" : `${3-filledCount} more recommended`}
              </p>
            </div>
          </div>
        )}

        {/* Tips */}
        <div style={{ background:"rgba(255,255,255,.03)", border:"1px solid rgba(255,255,255,.07)", borderRadius:16, padding:"18px 20px" }}>
          <p style={{ fontWeight:700, fontSize:".88rem", marginBottom:14 }}>📸 Photo tips</p>
          {[
            { icon:"🌟", color:"rgba(232,255,71,.1)", border:"rgba(232,255,71,.2)", tip:"Your first photo is your main photo — make it count!", sub:"Use a clear face photo with good lighting." },
            { icon:"😊", color:"rgba(74,222,128,.1)",  border:"rgba(74,222,128,.2)",  tip:"Smile and be yourself",  sub:"Authentic photos get 3x more matches than filtered ones." },
            { icon:"🖼️", color:"rgba(196,185,255,.1)", border:"rgba(196,185,255,.2)", tip:"Show your interests",    sub:"Hobby or activity photos spark great conversations." },
            { icon:"⠿",  color:"rgba(255,255,255,.06)",border:"rgba(255,255,255,.1)", tip:"Drag to reorder",        sub:"Drag photos around to change the order they appear." },
          ].map((t, i) => (
            <div key={i} className="tip-row" style={{ borderBottom:i===3 ? "none":undefined }}>
              <div className="tip-icon" style={{ background:t.color, border:`1px solid ${t.border}` }}>{t.icon}</div>
              <div>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".84rem", fontWeight:500, marginBottom:2 }}>{t.tip}</p>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".72rem", color:"rgba(240,237,232,.4)" }}>{t.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PhotoUpload;
