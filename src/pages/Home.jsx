import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Code2, Download, FileImage, FileText, FolderOpen, ImagePlus, Layers3, Search, Sparkles, UploadCloud, X, WandSparkles, RotateCcw } from "lucide-react";
import { deleteUpload, listUploads, saveUpload } from "../lib/fileStore";
import { processImageBlob, createCutoutPng } from "../lib/imageEngine";
import { normalizeImageAdjustments, renderAdjustedPng } from "../lib/imageEditor";

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Home({ onCreateProject, onDesign }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState(null);
  const [previewMode, setPreviewMode] = useState("SOURCE");
  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [motionPlaying, setMotionPlaying] = useState(true);
  const [motionSpeed, setMotionSpeed] = useState(1);
  
  const [vector, setVector] = useState(null);
  const [cutoutBlob, setCutoutBlob] = useState(null);
  const [material, setMaterial] = useState("#aebdca");
  const [adjustments, setAdjustments] = useState({ brightness: 100, contrast: 100, saturation: 100 });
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
      setPreviewMode("SOURCE");
      setAdjustments({ brightness: 100, contrast: 100, saturation: 100 });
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

  const normalizedAdjustments = normalizeImageAdjustments(adjustments);
  const imageFilter = `brightness(${normalizedAdjustments.brightness}%) contrast(${normalizedAdjustments.contrast}%) saturate(${normalizedAdjustments.saturation}%)`;

  async function exportEditedImage() {
    const source = previewMode === "CUTOUT" && cutoutBlob ? cutoutBlob : selected?.blob;
    if (!source) return;
    try {
      const edited = await renderAdjustedPng(source, adjustments);
      const url = URL.createObjectURL(edited);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${selected.name.replace(/\.[^.]+$/, "")}-edited.png`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setEngineError(error instanceof Error ? error.message : "Could not export the edited image.");
    }
  }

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
            <button className={`library-file ${selected?.id === file.id ? "selected" : ""}`} key={file.id} onClick={() => { setSelected(file); setPreviewMode("SOURCE"); setCutoutBlob(null); setVector(null); setAdjustments({ brightness: 100, contrast: 100, saturation: 100 }); setEngineError(""); }}>
              <span className="library-file-icon">{file.type?.startsWith("image/") ? <FileImage size={19} /> : <FileText size={19} />}</span>
              <span className="library-file-copy"><strong title={file.name}>{file.name}</strong><small>{formatSize(file.size)} · {file.type || "Unknown file"}</small></span>
              <span className="library-file-check"><Check size={14} /></span>
            </button>
          ))}
        </div> : <div className="library-empty"><FolderOpen size={22} /><strong>{query ? "No matching files" : "Your library is ready"}</strong><span>{query ? "Try another search." : "Drop your first file above to start building your library."}</span></div>}
      </section>

      {selected && <section className="file-preview-panel">
        <div className="preview-panel-heading"><div><span className="eyebrow">SELECTED FILE</span><h3>{selected.name}</h3></div><div className="preview-panel-actions">{selected.type?.startsWith("image/") && <button className="primary-button" onClick={() => onCreateProject(selected.name.replace(/\.[^.]+$/, ""), { artwork: [{ id: "library-" + selected.id, type: "image", x: 150, y: 100, width: 700, height: 450, uploadId: selected.id, name: selected.name }] })}><Layers3 size={14}/> Open in 2D editor</button>}<button className="preview-close" onClick={() => setSelected(null)} aria-label="Close preview"><X size={16} /></button></div></div>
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
              </div>
              <span className="cutout-live"><i /> LIVE DESIGN PREVIEW</span>
            </div>
            <div className={`cutout-stage ${previewMode === "SOURCE" ? "source-stage" : ""}`} style={{ "--material-color": material }}>
              {previewMode === "SOURCE" && previewUrl && <img className="cutout-source-image" src={previewUrl} alt={selected.name} style={{ filter: imageFilter }} />}
              {previewMode === "CUTOUT" && cutoutUrl && <div className="cutout-material-board"><img src={cutoutUrl} alt="Extracted transparent cutout preview" style={{ filter: imageFilter }} /></div>}
              {!activeVector && previewMode !== "SOURCE" && <div className="cutout-placeholder"><WandSparkles size={24} /><strong>Your cutout preview appears here</strong><span>Rebuild cutout to create a transparent artwork preview.</span></div>}
            </div>
            <div className="cutout-inspector">
              <div className="cutout-stats">
                <div><span>IMAGE SIZE</span><strong>{activeVector ? `${activeVector.width} × ${activeVector.height}` : "—"}</strong></div>
                <div><span>SELECTED PIXELS</span><strong>{activeVector ? activeVector.foregroundPixels.toLocaleString() : "—"}</strong></div><div><span>AUTO SELECTION</span><strong>{activeVector ? activeVector.threshold : "—"}</strong></div><div><span>EDGE CONTRAST</span><strong>{activeVector ? activeVector.analysis?.contrast ?? "—" : "—"}</strong></div>
              </div>
              <div className="material-picker"><span>PREVIEW BACKDROP</span>{[["#aebdca","Silver"],["#25364a","Graphite"],["#c5a477","Warm wood"],["#dce4ec","White"]].map(([color,label]) => <button key={color} title={label} aria-label={label} className={material === color ? "selected" : ""} style={{ "--swatch": color }} onClick={() => setMaterial(color)} />)}</div>
            </div>
          </div>
          <section className="artwork-motion-card" aria-label="Decorative 3D artwork finish preview">
            <div className="artwork-motion-heading">
              <div><span className="eyebrow">3D FINISH PREVIEW</span><strong>Artwork surface preview</strong><small>A dimensional wood-style presentation of your selected artwork.</small></div>
              <div className="artwork-motion-controls">
                <button className="secondary-button" onClick={() => setMotionPlaying((playing) => !playing)} aria-pressed={motionPlaying}>{motionPlaying ? "Pause" : "Play"}</button>
                <button className="secondary-button" onClick={() => setMotionSpeed((speed) => speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)} aria-label={`Preview animation speed ${motionSpeed} times`}>{motionSpeed}× speed</button>
              </div>
            </div>
            <div className={`artwork-motion-stage ${motionPlaying ? "is-playing" : "is-paused"}`} style={{ "--motion-duration": `${14 / motionSpeed}s` }}>
              <div className="artwork-preview-board">
                <div className="artwork-board-edge" />
                <div className="artwork-board-face">
                  <div className="artwork-wood-grain grain-one" />
                  <div className="artwork-wood-grain grain-two" />
                  <div className="artwork-relief">
                    <span className="relief-ring ring-a" />
                    <span className="relief-ring ring-b" />
                    <span className="relief-ring ring-c" />
                    <span className="relief-center"><Sparkles size={20} /></span>
                    <span className="relief-glint" />
                  </div>
                  <span className="artwork-board-label">SURFACE STUDY <i /> WOOD FINISH</span>
                </div>
              </div>
              <span className="artwork-motion-status">{motionPlaying ? "PREVIEW ANIMATING" : "PREVIEW PAUSED"}</span>
            </div>
            <p className="artwork-motion-note">Decorative 3D-style finish preview. The animation is visual only and does not represent a cutter, cutting path, or machine movement.</p>
          </section>
          <div className="artwork-adjustments">
            <div className="artwork-adjustments-heading"><div><span className="eyebrow">IMAGE FINISH</span><strong>Fine-tune your artwork</strong><small>Adjust the visual preview, then export a fresh PNG.</small></div><button className="secondary-button" onClick={() => setAdjustments({ brightness: 100, contrast: 100, saturation: 100 })}><RotateCcw size={13} /> Reset</button></div>
            <div className="artwork-sliders">{[["brightness", "Brightness"], ["contrast", "Contrast"], ["saturation", "Saturation"]].map(([key, label]) => <label key={key}><span>{label}<strong>{normalizedAdjustments[key]}%</strong></span><input type="range" min="0" max="200" value={normalizedAdjustments[key]} onChange={(event) => setAdjustments((current) => ({ ...current, [key]: Number(event.target.value) }))} /></label>)}</div>
          </div>
          <div className="engine-export-row"><span>Artwork preview ready · local PNG export</span><div className="cutout-export-actions">{activeVector && <button className="secondary-button" onClick={() => { const url = URL.createObjectURL(cutoutBlob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${selected.name.replace(/\.[^.]+$/, "")}-cutout.png`; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); }}><Download size={14} /> Export transparent PNG</button>}<button className="secondary-button" onClick={exportEditedImage}><Download size={14} /> Export edited PNG</button></div></div>
          <p className="preview-disclaimer">Image adjustments are visual artwork edits. The cutout is a contrast-based transparency preview and may need manual review on complex images.</p>
        </> : <div className="non-image-preview"><FileText size={25} /><span>File saved in your library. Image processing is available for image files.</span></div>}
        <div className="preview-file-actions"><span>{formatSize(selected.size)} · Stored on this device</span><button className="secondary-button" onClick={() => removeFile(selected)}><X size={14} /> Remove from library</button></div>
      </section>}
    </div>
  );
}
