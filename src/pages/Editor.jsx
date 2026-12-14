import { useMemo, useRef, useState } from "react";
import { Braces, Check, Code2, Download, FileUp, Layers3, Search, Save, Box } from "lucide-react";
import DrawingCanvas from "../components/DrawingCanvas";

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
  const fileInput = useRef(null);
  const report = useMemo(() => inspectText(draft), [draft]);

  function updateCode(value) {
    setDraft(value);
    onUpdateProject({ code: value });
  }

  function exportText() {
    const blob = new Blob([draft], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${(project?.name || "untitled").replace(/[^a-z0-9-_]+/gi, "-")}.${extension}`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importText(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) { window.alert("Choose a text document smaller than 1 MB."); return; }
    const ext = file.name.split(".").pop().toLowerCase();
    if (!languages.includes(ext)) { window.alert("This editor accepts general text and source files: TXT, JS, JSX, TS, TSX, HTML, CSS, JSON and MD."); return; }
    const contents = await file.text();
    setDraft(contents); setExtension(ext); onUpdateProject({ code: contents, extension: ext });
    event.target.value = "";
  }

  function replaceAll() {
    if (!findText) return;
    updateCode(draft.split(findText).join(replaceText));
  }

  function handleEditorKey(event) {
    if (event.key === "Tab") {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${draft.slice(0, start)}  ${draft.slice(end)}`;
      updateCode(next);
      requestAnimationFrame(() => { target.selectionStart = target.selectionEnd = start + 2; });
    }
  }

  function exportProject() {
    const payload = { format: "gclab-project", version: 1, project: { ...project, code: draft, extension, artwork: project?.artwork ?? [] } };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${project?.name || "project"}.gclab.json`; anchor.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="page-content editor-page">
      <div className="page-heading editor-heading">
        <div><span className="eyebrow">PROJECT WORKSPACE</span><h2>{project?.name ?? "No project open"}</h2><p>Design artwork, inspect a presentation view, or edit a general text document.</p></div>
        <div className="heading-actions">
          {project && <button className="secondary-button" onClick={exportProject}><Save size={15} /> Save project file</button>}
          <button className="secondary-button" onClick={() => fileInput.current?.click()}><FileUp size={16} /> Import text</button>
          <input ref={fileInput} className="visually-hidden" type="file" accept=".txt,.js,.jsx,.ts,.tsx,.html,.css,.json,.md" onChange={importText} />
          <button className="primary-button" onClick={project ? exportText : onNewProject}><Download size={16} /> Export text</button>
        </div>
      </div>
      {!project ? <div className="editor-empty"><Code2 size={28} /><h3>No project open</h3><p>Create a project to start drawing and editing.</p><button className="primary-button" onClick={onNewProject}>Create project</button></div> : <>
        <nav className="project-tabs" aria-label="Project workspace tabs">
          <button className={tab === "design" ? "active" : ""} onClick={() => setTab("design")}><Layers3 size={15} /> 2D Design</button>
          <button className={tab === "view" ? "active" : ""} onClick={() => setTab("view")}><Box size={15} /> 3D View</button>
          <button className={tab === "code" ? "active" : ""} onClick={() => setTab("code")}><Braces size={15} /> Text Editor</button>
        </nav>
        {tab === "design" && <DrawingCanvas artwork={project.artwork ?? []} onChange={(artwork) => onUpdateProject({ artwork })} />}
        {tab === "view" && <section className="presentation-view"><div className="presentation-heading"><div><span className="eyebrow">ARTWORK PRESENTATION</span><h3>Dimensional preview</h3><p>A visual presentation of your 2D composition, not a manufacturing or machine simulation.</p></div><span className="presentation-count">{(project.artwork ?? []).length} elements</span></div><div className="presentation-stage"><div className="presentation-board"><svg viewBox="0 0 1000 650" role="img" aria-label="Decorative dimensional presentation of project artwork"><rect width="1000" height="650" fill="#132b40" />{(project.artwork ?? []).map((item) => { if (item.type === "rect") return <rect key={item.id} x={item.x} y={item.y} width={item.width} height={item.height} rx="3" fill={item.color} fillOpacity=".22" stroke={item.color} strokeWidth="4" />; if (item.type === "ellipse") return <ellipse key={item.id} cx={item.x + item.width / 2} cy={item.y + item.height / 2} rx={item.width / 2} ry={item.height / 2} fill={item.color} fillOpacity=".2" stroke={item.color} strokeWidth="4" />; if (item.type === "line") return <line key={item.id} x1={item.x1} y1={item.y1} x2={item.x2} y2={item.y2} stroke={item.color} strokeWidth="5" />; if (item.type === "text") return <text key={item.id} x={item.x} y={item.y} fill={item.color} fontSize={item.size}>{item.text}</text>; if (item.type === "image") return <image key={item.id} href={item.src} x={item.x} y={item.y} width={item.width} height={item.height} preserveAspectRatio="xMidYMid meet" />; return null; })}</svg></div></div><p className="presentation-note">This view adds perspective and surface styling only. It does not calculate depth, paths, tools, or machine movement.</p></section>}
        {tab === "code" && <section className="editor-panel">
          <div className="panel-toolbar"><div className="panel-file"><span className="file-indicator" /><Code2 size={15} /> {project.name}.{extension}</div><div className="code-toolbar-actions"><select aria-label="Document type" value={extension} onChange={(event) => { setExtension(event.target.value); onUpdateProject({ extension: event.target.value }); }}>{languages.map((value) => <option key={value} value={value}>.{value}</option>)}</select><span className="save-indicator"><Save size={13} /> Autosaved</span></div></div>
          <div className="find-replace"><label><Search size={13} /><input value={findText} onChange={(event) => setFindText(event.target.value)} placeholder="Find text" /></label><input value={replaceText} onChange={(event) => setReplaceText(event.target.value)} placeholder="Replace with" /><button className="secondary-button" onClick={replaceAll} disabled={!findText}>Replace all</button></div>
          <div className="code-editor-wrap"><pre className="code-line-numbers" aria-hidden="true">{draft.split("\n").map((_, index) => index + 1).join("\n")}</pre><textarea className="code-editor" spellCheck="false" value={draft} onChange={(event) => updateCode(event.target.value)} onKeyDown={handleEditorKey} placeholder="Start writing or import a text/source file…" aria-label="General text and source editor" /></div>
          <div className="editor-footer"><span>{report.lineCount} lines</span><span>{report.characterCount.toLocaleString()} characters</span><span>{report.warnings.length ? report.warnings.join(" ") : "Basic document checks passed"}</span></div>
        </section>}
      </>}
    </div>
  );
}
