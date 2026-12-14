import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Code2, Download, FileImage, FileText, FolderOpen, ImagePlus, Layers3, Pause, Play, RotateCcw, Search, Sparkles, UploadCloud, X, WandSparkles } from "lucide-react";
import { deleteUpload, listUploads, saveUpload } from "../lib/fileStore";
import { processImageBlob, createVectorSvg, createCutoutPng, buildExtrusionFaces } from "../lib/imageEngine";

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function downloadText(content, filename, type = "image/svg+xml") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function Home({ onCreateProject, onDesign }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState(null);
  const [previewMode, setPreviewMode] = useState("2D");
  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [pathPlaying, setPathPlaying] = useState(true);
  const [pathReplay, setPathReplay] = useState(0);
  
  const [vector, setVector] = useState(null);
  const [cutoutBlob, setCutoutBlob] = useState(null);
  const [material, setMaterial] = useState("#aebdca");
  const [message, setMessage] = useState("Files are stored in this browser on this device.");
  const [engineError, setEngineError] = useState("");

  useEffect(() => {
    let active = true;
    listUploads().then((items) => { if (active) setFiles(items); }).catch(() => {
      if (active) setMessage("Browser file storage is unavailable. Try another browser.");
    });
    return () => { active = false; };
  }, []);

  const previewUrl = useMemo(
    () => selected?.blob && selected.type?.startsWith("image/") ? URL.createObjectURL(selected.blob) : "",
    [selected],
  );

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const activeVector = vector?.fileId === selected?.id ? vector : null;
  const cutoutUrl = useMemo(() => cutoutBlob ? URL.createObjectURL(cutoutBlob) : "", [cutoutBlob]);
  useEffect(() => () => { if (cutoutUrl) URL.revokeObjectURL(cutoutUrl); }, [cutoutUrl]);

  const visibleFiles = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return files;
    return files.filter((file) => `${file.name} ${file.type}`.toLowerCase().includes(term));
  }, [files, query]);

  async function importFiles(fileList) {
    const incoming = Array.from(fileList ?? []);
    if (!incoming.length) return;
    setSaving(true);
    setMessage(`Saving ${incoming.length} file${incoming.length === 1 ? "" : "s"}…`);
    try {
      const saved = await Promise.all(incoming.map(saveUpload));
      const all = await listUploads();
      setFiles(all);
      setSelected(saved.find((file) => file.type?.startsWith("image/")) ?? saved[0] ?? null);
      if (navigator.storage?.persist) {
        const persistent = await navigator.storage.persist();
        setMessage(persistent
          ? "Saved on this device. Browser storage protection is enabled."
          : "Saved on this device. Browser storage may still be cleared by browser settings.");
      } else {
        setMessage("Saved on this device in browser storage.");
      }
    } catch {
      setMessage("Some files could not be saved. Check available browser storage and try again.");
    } finally {
      setSaving(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function runImageEngine() {
    if (!selected?.blob) return;
    setProcessing(true);
    setEngineError("");
    try {
      const result = await processImageBlob(selected.blob);
      const cutout = await createCutoutPng(selected.blob, result);
      setCutoutBlob(cutout);
      setVector({ ...result, fileId: selected.id });
      setPreviewMode("CUTOUT");
    } catch (error) {
      setCutoutBlob(null);
      setEngineError(error instanceof Error ? error.message : "Image processing failed. Try another image.");
    } finally {
      setProcessing(false);
    }
  }

  async function removeFile(file) {
    await deleteUpload(file.id);
    setFiles((current) => current.filter((item) => item.id !== file.id));
    if (selected?.id === file.id) setSelected(null);
  }

  const extrusionFaces = activeVector ? buildExtrusionFaces(activeVector.contours, 18) : [];

  return (
    <div className="page-content home-page">
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="eyebrow"><Sparkles size={12} /> THE G CODE LAB / CREATIVE WORKSPACE</span>
          <h2>Make something<br /><span>extraordinary.</span></h2>
          <p>Drop in an image or file and bring your next idea into the workspace.</p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-ring ring-one" /><div className="art-ring ring-two" />
          <div className="art-core"><Layers3 size={34} strokeWidth={1.5} /></div>
          <button className="welcome-float float-top" onClick={onDesign} aria-label="Open design workspace"><Code2 size={13} /><span>DESIGN</span><ArrowUpRight size={12} /></button>
          <button className="welcome-float float-bottom" onClick={onCreateProject} aria-label="Create a project"><FolderOpen size={13} /><span>CREATE</span><ArrowUpRight size={12} /></button>
          <div className="welcome-orbit-dot" />
        </div>
        <span className="welcome-card-index">GCL / WORKSPACE</span>
      </section>

      <section className="home-import-section">
        <div className="home-section-heading">
          <div><span className="eyebrow">START WITH AN IMAGE OR FILE</span><h2>Drop it in. Make it yours.</h2></div>
          <span className="home-storage-state"><i /> LOCAL FILE LIBRARY</span>
        </div>
        <div
          className={`drop-zone ${dragging ? "is-dragging" : ""}`}
          onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
          onDrop={(event) => { event.preventDefault(); setDragging(false); importFiles(event.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); inputRef.current?.click(); } }}
          aria-label="Upload or drop files into your library"
        >
          <input ref={inputRef} className="visually-hidden" type="file" multiple accept="image/*,.nc,.gcode,.tap,.txt,.svg,.pdf" onChange={(event) => importFiles(event.target.files)} />
          <div className="drop-icon"><UploadCloud size={25} /></div>
          <div className="drop-copy"><strong>{saving ? "Saving your files…" : "Drag and drop files here"}</strong><span>Images, artwork, documents and project files</span></div>
          <span className="drop-browse"><ImagePlus size={15} /> Browse files</span>
        </div>
        <p className="storage-note"><Check size={13} /> {message}</p>
      </section>

      <section className="home-library">
        <div className="home-section-heading library-heading">
          <div><span className="eyebrow">YOUR WORKSPACE</span><h2>File library <span className="file-count">{files.length}</span></h2></div>
          <label className="library-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your files…" aria-label="Search uploaded files" /></label>
        </div>
        {visibleFiles.length ? <div className="library-grid">
          {visibleFiles.map((file) => (
            <button className={`library-file ${selected?.id === file.id ? "selected" : ""}`} key={file.id} onClick={() => { setSelected(file); setPreviewMode("SOURCE"); setCutoutBlob(null); setEngineError(""); }}>
              <span className="library-file-icon">{file.type?.startsWith("image/") ? <FileImage size={19} /> : <FileText size={19} />}</span>
              <span className="library-file-copy"><strong title={file.name}>{file.name}</strong><small>{formatSize(file.size)} · {file.type || "Unknown file"}</small></span>
              <span className="library-file-check"><Check size={14} /></span>
            </button>
          ))}
        </div> : <div className="library-empty"><FolderOpen size={22} /><strong>{query ? "No matching files" : "Your library is ready"}</strong><span>{query ? "Try another search." : "Drop your first file above to start building your library."}</span></div>}
      </section>

      {selected && <section className="file-preview-panel">
        <div className="preview-panel-heading"><div><span className="eyebrow">SELECTED FILE</span><h3>{selected.name}</h3></div><button className="preview-close" onClick={() => setSelected(null)} aria-label="Close preview"><X size={16} /></button></div>
        {selected.type?.startsWith("image/") ? <>
          <div className="engine-controls">
            <div><span className="eyebrow">IMAGE REFORM STUDIO</span><strong>Preview the extracted shape</strong><small>Local pixel analysis · editable vector boundary</small></div>
            <div className="auto-analysis-state"><span className="auto-analysis-pulse" /><strong>AUTO IMAGE SENSING</strong><small>Contrast · edge detail · shape polarity analyzed per image</small></div>
            <button className="primary-button engine-run" onClick={runImageEngine} disabled={processing}><WandSparkles size={15} />{processing ? "Building preview…" : "Rebuild cutout"}</button>
          </div>
          {engineError && <p className="engine-error" role="alert">{engineError}</p>}
          <div className="cutout-workbench">
            <div className="cutout-toolbar">
              <div className="cutout-mode-tabs" role="group" aria-label="Preview mode">
                <button className={previewMode === "SOURCE" ? "active" : ""} onClick={() => setPreviewMode("SOURCE")}>01 / ORIGINAL</button>
                <button disabled={!activeVector} className={previewMode === "CUTOUT" ? "active" : ""} onClick={() => setPreviewMode("CUTOUT")}>02 / CUTOUT</button>
                <button disabled={!activeVector} className={previewMode === "PATH" ? "active" : ""} onClick={() => { setPreviewMode("PATH"); setPathPlaying(true); }}>03 / PATH</button><button disabled={!activeVector} className={previewMode === "3D" ? "active" : ""} onClick={() => setPreviewMode("3D")}>04 / DEPTH</button>
              </div>
              <span className="cutout-live"><i /> LIVE DESIGN PREVIEW</span>
            </div>
            <div className={`cutout-stage ${previewMode === "SOURCE" ? "source-stage" : ""}`} style={{ "--material-color": material }}>
              {previewMode === "SOURCE" && previewUrl && <img className="cutout-source-image" src={previewUrl} alt={selected.name} />}
              {previewMode === "CUTOUT" && cutoutUrl && <div className="cutout-material-board"><img src={cutoutUrl} alt="Extracted transparent cutout preview" /></div>}
              {previewMode === "PATH" && activeVector && <div className="path-preview">
                <img src={previewUrl} alt="" />
                <svg viewBox={`0 0 ${activeVector.width} ${activeVector.height}`} role="img" aria-label="Animated visual contour trajectory preview" preserveAspectRatio="xMidYMid meet">
                  <path d={activeVector.pathData} fill="none" stroke="#06101b" strokeWidth="4" strokeLinejoin="round" />
                  <path d={activeVector.pathData} fill="none" stroke="#50c7ff" strokeWidth="1.8" strokeDasharray="5 3" strokeLinejoin="round" />
                  <path id="live-trajectory-track" d={activeVector.trajectoryPath || activeVector.pathData} fill="none" stroke="#bceaff" strokeWidth="1.2" strokeDasharray="2 5" />
                  {pathPlaying && <circle r="5.5" fill="#eafaff" stroke="#158cff" strokeWidth="2"><animateMotion key={pathReplay} dur="9s" repeatCount="indefinite" rotate="auto"><mpath href="#live-trajectory-track" /></animateMotion></circle>}
                  {pathPlaying && <circle r="10" fill="none" stroke="#36baff" strokeWidth="1" opacity=".75"><animateMotion key={pathReplay} dur="9s" repeatCount="indefinite" rotate="auto"><mpath href="#live-trajectory-track" /></animateMotion></circle>}
                </svg>
                <div className="path-preview-controls">
                  <button onClick={() => setPathPlaying((playing) => !playing)}>{pathPlaying ? <Pause size={13} /> : <Play size={13} />}{pathPlaying ? "PAUSE" : "PLAY PATH"}</button>
                  <button onClick={() => { setPathPlaying(true); setPathReplay((value) => value + 1); }}><RotateCcw size={13} /> RESTART</button>
                  <span>LIVE CONTOUR FOLLOW · VISUAL SIMULATION</span>
                </div>
                <span className="path-preview-tag">ON-SCREEN PREVIEW ONLY</span>
              </div>}
              {previewMode === "3D" && activeVector && <svg viewBox={`0 -18 ${activeVector.width + 18} ${activeVector.height + 18}`} role="img" aria-label="Extruded depth preview of the extracted shape" className="engine-svg" preserveAspectRatio="xMidYMid meet">
                {extrusionFaces.map((face, index) => <polygon key={index} points={face.points.map((point) => point.join(",")).join(" ")} fill="#155080" stroke="#8acaff" strokeWidth=".7" />)}
                <path d={activeVector.pathData} fill="#dceeff" fillRule="evenodd" stroke="#328bd3" strokeWidth="1" strokeLinejoin="round" />
              </svg>}
              {!activeVector && previewMode !== "SOURCE" && <div className="cutout-placeholder"><WandSparkles size={24} /><strong>Your cutout preview appears here</strong><span>Rebuild cutout to extract the shape and create its depth view.</span></div>}
            </div>
            <div className="cutout-inspector">
              <div className="cutout-stats">
                <div><span>BOUNDARIES</span><strong>{activeVector ? activeVector.contours.length : "—"}</strong></div>
                <div><span>IMAGE SIZE</span><strong>{activeVector ? `${activeVector.width} × ${activeVector.height}` : "—"}</strong></div>
                <div><span>SELECTED PIXELS</span><strong>{activeVector ? activeVector.foregroundPixels.toLocaleString() : "—"}</strong></div><div><span>AUTO THRESHOLD</span><strong>{activeVector ? activeVector.threshold : "—"}</strong></div><div><span>EDGE CONTRAST</span><strong>{activeVector ? activeVector.analysis?.contrast ?? "—" : "—"}</strong></div><div><span>SEGMENTATION</span><strong>{activeVector ? activeVector.analysis?.method ?? "AUTO" : "—"}</strong></div><div><span>CONFIDENCE</span><strong>{activeVector ? `${activeVector.analysis?.confidence ?? 0}%` : "—"}</strong></div>
              </div>
              <div className="material-picker"><span>PREVIEW MATERIAL</span>{[["#aebdca","Silver"],["#25364a","Graphite"],["#c5a477","Warm wood"],["#dce4ec","White"]].map(([color,label]) => <button key={color} title={label} aria-label={label} className={material === color ? "selected" : ""} style={{ "--swatch": color }} onClick={() => setMaterial(color)} />)}</div>
            </div>
          </div>
          {activeVector && <div className="engine-export-row"><span>Transparent cutout + editable vector boundary ready</span><div className="cutout-export-actions"><button className="secondary-button" onClick={() => downloadText(createVectorSvg(activeVector), `${selected.name.replace(/\.[^.]+$/, "")}.svg`)}><Download size={14} /> Export SVG</button><button className="secondary-button" onClick={() => { const url = URL.createObjectURL(cutoutBlob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${selected.name.replace(/\.[^.]+$/, "")}-cutout.png`; anchor.click(); URL.revokeObjectURL(url); }}><Download size={14} /> Export transparent PNG</button></div></div>}
          <p className="preview-disclaimer">Automatic sensing combines border-color separation, global contrast analysis, and small-region cleanup. The moving marker follows the largest detected contour as an on-screen visualization only; it is not a cutter simulation, machine-ready trajectory, or guarantee of physical results.</p>
        </> : <div className="non-image-preview"><FileText size={25} /><span>File saved in your library. Image processing is available for image files.</span></div>}
        <div className="preview-file-actions"><span>{formatSize(selected.size)} · Stored on this device</span><button className="secondary-button" onClick={() => removeFile(selected)}><X size={14} /> Remove from library</button></div>
      </section>}
    </div>
  );
}
