import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Code2, FileImage, FileText, FolderOpen, ImagePlus, Layers3, Search, Sparkles, UploadCloud, X } from "lucide-react";
import { deleteUpload, listUploads, saveUpload } from "../lib/fileStore";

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
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewMode, setPreviewMode] = useState("2D");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("Files are stored in this browser on this device.");

  useEffect(() => {
    let active = true;
    listUploads().then((items) => { if (active) setFiles(items); }).catch(() => {
      if (active) setMessage("Browser file storage is unavailable. Try another browser.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selected?.blob || !selected.type?.startsWith("image/")) {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(selected.blob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selected]);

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

  async function removeFile(file) {
    await deleteUpload(file.id);
    setFiles((current) => current.filter((item) => item.id !== file.id));
    if (selected?.id === file.id) setSelected(null);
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
          <div className="art-ring ring-one" />
          <div className="art-ring ring-two" />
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
          role="button"
          tabIndex={0}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); inputRef.current?.click(); } }}
          aria-label="Upload or drop files into your library"
        >
          <input ref={inputRef} className="visually-hidden" type="file" multiple onChange={(event) => importFiles(event.target.files)} />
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
        {visibleFiles.length ? (
          <div className="library-grid">
            {visibleFiles.map((file) => (
              <button className={`library-file ${selected?.id === file.id ? "selected" : ""}`} key={file.id} onClick={() => setSelected(file)}>
                <span className="library-file-icon">{file.type?.startsWith("image/") ? <FileImage size={19} /> : <FileText size={19} />}</span>
                <span className="library-file-copy"><strong title={file.name}>{file.name}</strong><small>{formatSize(file.size)} · {file.type || "Unknown file"}</small></span>
                <span className="library-file-check"><Check size={14} /></span>
              </button>
            ))}
          </div>
        ) : (
          <div className="library-empty"><FolderOpen size={22} /><strong>{query ? "No matching files" : "Your library is ready"}</strong><span>{query ? "Try another search." : "Drop your first file above to start building your library."}</span></div>
        )}
      </section>

      {selected && (
        <section className="file-preview-panel">
          <div className="preview-panel-heading"><div><span className="eyebrow">SELECTED FILE</span><h3>{selected.name}</h3></div><button className="preview-close" onClick={() => setSelected(null)} aria-label="Close preview"><X size={16} /></button></div>
          {selected.type?.startsWith("image/") ? (
            <>
              <div className={`image-preview-stage ${previewMode === "3D" ? "preview-3d" : ""}`}>{previewUrl ? <img src={previewUrl} alt={selected.name} /> : null}</div>
              <div className="preview-mode-switch"><span>IMAGE VIEW</span><div><button className={previewMode === "2D" ? "active" : ""} onClick={() => setPreviewMode("2D")}>2D</button><button className={previewMode === "3D" ? "active" : ""} onClick={() => setPreviewMode("3D")}>3D concept</button></div></div>
              <p className="preview-disclaimer">2D shows your original image. 3D concept is a visual presentation only; image-to-geometry reconstruction is not implemented yet.</p>
            </>
          ) : <div className="non-image-preview"><FileText size={25} /><span>File saved in your library. Image preview is available for image files.</span></div>}
          <div className="preview-file-actions"><span>{formatSize(selected.size)} · Stored on this device</span><button className="secondary-button" onClick={() => removeFile(selected)}><X size={14} /> Remove from library</button></div>
        </section>
      )}
    </div>
  );
}
