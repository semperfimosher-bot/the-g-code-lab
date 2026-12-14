import { useMemo, useRef, useState } from "react";
import { Braces, Code2, Download, Eye, FileUp, Layers3, Search, Save, Box, RefreshCw } from "lucide-react";
import DrawingCanvas from "../components/DrawingCanvas";
import Artwork3D from "../components/Artwork3D";

const languages = ["txt", "js", "jsx", "ts", "tsx", "html", "css", "json", "md"];
function inspectText(source) {
  const lines = source.split(/\r?\n/);
  const warnings = [];
  if (source.includes("\u0000")) warnings.push("The document contains a null character.");
  if (lines.some((line) => line.length > 500)) warnings.push("One or more lines are unusually long.");
  if (source.length > 1_000_000) warnings.push("This document is over 1 MB.");
  return { lineCount: lines.length, characterCount: source.length, warnings };
}

export default function Editor({ project, onUpdateProject, onNewProject }) {
  const [tab, setTab] = useState("design");
  const [draft, setDraft] = useState(project?.code ?? "");
  const [extension, setExtension] = useState(project?.extension ?? "txt");
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const fileInput = useRef(null);
  const report = useMemo(() => inspectText(draft), [draft]);

  function updateCode(value) { setDraft(value); onUpdateProject({ code: value }); }
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = name; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportText() { download(`${(project?.name || "untitled").replace(/[^a-z0-9-_]+/gi, "-")}.${extension}`, draft, "text/plain;charset=utf-8"); }
  async function importText(event) {
    const file = event.target.files?.[0]; if (!file) return;
    if (file.size > 5_000_000) { window.alert("Choose a text document smaller than 1 MB."); return; }
    const ext = file.name.split(".").pop().toLowerCase();
    if (!languages.includes(ext)) { window.alert("Choose a supported text or source file."); return; }
    const contents = await file.text(); setDraft(contents); setExtension(ext); onUpdateProject({ code: contents, extension: ext }); event.target.value = "";
  }
  function replaceAll() { if (findText) updateCode(draft.split(findText).join(replaceText)); }
  function handleEditorKey(event) {
    if (event.key !== "Tab") return;
    event.preventDefault(); const target = event.currentTarget; const start = target.selectionStart; const end = target.selectionEnd;
    updateCode(`${draft.slice(0, start)}  ${draft.slice(end)}`);
    requestAnimationFrame(() => { target.selectionStart = target.selectionEnd = start + 2; });
  }
  function exportProject() {
    const payload = { format: "gclab-project", version: 2, project: { ...project, code: draft, extension, artwork: project?.artwork ?? [] } };
    download(`${project?.name || "project"}.gclab.json`, JSON.stringify(payload, null, 2), "application/json");
  }
  return <div className="page-content editor-page">
    <div className="page-heading editor-heading">
      <div><span className="eyebrow">CREATIVE PROJECT / WORKSPACE</span><h2>{project?.name ?? "No project open"}</h2><p>Your artwork, dimensional scene, and editable source in one place.</p></div>
      <div className="heading-actions">
        {project && <button className="secondary-button" onClick={exportProject}><Save size={15}/> Save project</button>}
        <button className="secondary-button" onClick={() => fileInput.current?.click()}><FileUp size={16}/> Open source</button>
        <input ref={fileInput} className="visually-hidden" type="file" accept=".txt,.js,.jsx,.ts,.tsx,.html,.css,.json,.md" onChange={importText}/>
        <button className="primary-button" onClick={project ? exportText : onNewProject}><Download size={16}/> Export text</button>
      </div>
    </div>
    {!project ? <div className="editor-empty"><Code2 size={28}/><h3>No project open</h3><p>Create a project to start designing.</p><button className="primary-button" onClick={onNewProject}>Create project</button></div> : <>
      <nav className="project-tabs" aria-label="Project workspace tabs">
        <button className={tab === "design" ? "active" : ""} onClick={() => setTab("design")}><Layers3 size={15}/> 2D Design</button>
        <button className={tab === "view" ? "active" : ""} onClick={() => setTab("view")}><Box size={15}/> 3D Studio</button>
        <button className={tab === "code" ? "active" : ""} onClick={() => setTab("code")}><Braces size={15}/> Code Editor</button>
      </nav>
      {tab === "design" && <DrawingCanvas artwork={project.artwork ?? []} onChange={(artwork) => onUpdateProject({ artwork })}/>}
      {tab === "view" && <Artwork3D artwork={project.artwork ?? []}/>}
      {tab === "code" && <section className="editor-panel">
        <div className="panel-toolbar"><div className="panel-file"><span className="file-indicator"/><Code2 size={15}/>{project.name}.{extension}</div><div className="code-toolbar-actions">
          <select aria-label="Document type" value={extension} onChange={(event) => { setExtension(event.target.value); onUpdateProject({ extension: event.target.value }); }}>{languages.map((value) => <option key={value} value={value}>.{value}</option>)}</select>
          <button className="secondary-button" onClick={() => setShowPreview((value) => !value)}><Eye size={14}/>{showPreview ? "Hide preview" : "Preview"}</button>
          <span className="save-indicator"><Save size={13}/> Autosaved</span>
        </div></div>
        <div className="find-replace"><label><Search size={13}/><input value={findText} onChange={(event) => setFindText(event.target.value)} placeholder="Find text"/></label><input value={replaceText} onChange={(event) => setReplaceText(event.target.value)} placeholder="Replace with"/><button className="secondary-button" onClick={replaceAll} disabled={!findText}>Replace all</button></div>
        <div className="code-editor-wrap"><pre className="code-line-numbers" aria-hidden="true">{draft.split("\n").map((_, index) => index + 1).join("\n")}</pre><textarea className="code-editor" spellCheck="false" value={draft} onChange={(event) => updateCode(event.target.value)} onKeyDown={handleEditorKey} placeholder="Open a source file or start writing…" aria-label="Text and source editor"/></div>
        {showPreview && <div className="source-preview"><div><span className="eyebrow">PROJECT PREVIEW</span><strong>Live artwork output</strong><button onClick={() => setShowPreview(false)}><RefreshCw size={13}/> Close</button></div><div className="source-preview-stage">{extension === "html" ? <iframe className="code-live-preview" title="HTML source preview" sandbox="" srcDoc={draft} /> : <svg viewBox="0 0 1000 650" role="img" aria-label="Current project artwork preview"><rect width="1000" height="650" fill="#091522"/>{(project.artwork ?? []).map((item) => item.type === "rect" ? <rect key={item.id} x={item.x} y={item.y} width={item.width} height={item.height} fill={item.color} fillOpacity=".22" stroke={item.color} strokeWidth="4"/> : item.type === "ellipse" ? <ellipse key={item.id} cx={item.x + item.width/2} cy={item.y + item.height/2} rx={item.width/2} ry={item.height/2} fill={item.color} fillOpacity=".2" stroke={item.color} strokeWidth="4"/> : item.type === "line" ? <line key={item.id} x1={item.x1} y1={item.y1} x2={item.x2} y2={item.y2} stroke={item.color} strokeWidth="5"/> : item.type === "text" ? <text key={item.id} x={item.x} y={item.y} fill={item.color} fontSize={item.size}>{item.text}</text> : item.type === "image" ? <image key={item.id} href={item.src} x={item.x} y={item.y} width={item.width} height={item.height}/> : null)}</svg>}</div><p>{extension === "html" ? "HTML preview is sandboxed; scripts and external page access are disabled." : "Preview reflects the saved visual artwork. Source text is edited as text and is not executed in the application."}</p></div>}
        <div className="editor-footer"><span>{report.lineCount} lines</span><span>{report.characterCount.toLocaleString()} characters</span><span>{report.warnings.length ? report.warnings.join(" ") : "Document checks passed"}</span></div>
      </section>}
    </>}
  </div>;
}
