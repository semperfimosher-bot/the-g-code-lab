import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Code2, Download, FileUp, Save } from "lucide-react";

function inspectText(source) {
  const lines = source.split(/\r?\n/);
  const meaningful = lines.filter((line) => line.trim() && !line.trim().startsWith("(") && !line.trim().startsWith(";"));
  const warnings = [];
  if (source.includes("\u0000")) warnings.push("The document contains a null character.");
  if (lines.some((line) => line.length > 500)) warnings.push("One or more lines are unusually long.");
  return { lineCount: lines.length, characterCount: source.length, meaningfulCount: meaningful.length, warnings };
}

export default function Editor({ project, onCodeChange, onNewProject }) {
  const [draft, setDraft] = useState(project?.code ?? "");
  const fileInput = useRef(null);

  useEffect(() => setDraft(project?.code ?? ""), [project?.id, project?.code]);

  const report = inspectText(draft);

  function update(value) {
    setDraft(value);
    onCodeChange(value);
  }

  function exportFile() {
    const blob = new Blob([draft], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${(project?.name || "g-code-project").replace(/[^a-z0-9-_]+/gi, "-")}.nc`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    update(await file.text());
    event.target.value = "";
  }

  return (
    <div className="page-content editor-page">
      <div className="page-heading editor-heading">
        <div><span className="eyebrow">CODE WORKSPACE</span><h2>{project?.name ?? "G-code editor"}</h2><p>Open a project to edit its text file, or start a new project.</p></div>
        <div className="heading-actions">
          <button className="secondary-button" onClick={() => fileInput.current?.click()}><FileUp size={16} /> Import file</button>
          <input ref={fileInput} className="visually-hidden" type="file" accept=".nc,.gcode,.tap,.txt" onChange={importFile} />
          <button className="primary-button" onClick={exportFile}><Download size={16} /> Export</button>
        </div>
      </div>
      <section className="editor-panel">
        <div className="panel-toolbar">
          <div className="panel-file"><span className="file-indicator" /><Code2 size={15} /> {project ? `${project.name}.nc` : "untitled.nc"}</div>
          <span className="save-indicator"><Save size={13} /> Saved locally</span>
        </div>
        {project ? (
          <textarea className="code-editor" spellCheck="false" value={draft} onChange={(event) => update(event.target.value)} placeholder="Paste or type text here…" aria-label="Project text editor" />
        ) : (
          <div className="editor-empty"><Code2 size={28} /><h3>No project open</h3><p>Create a project to start editing and saving a local text file.</p><button className="primary-button" onClick={onNewProject}>Create project</button></div>
        )}
        <div className="editor-footer"><span>{report.lineCount} lines</span><span>{report.characterCount.toLocaleString()} characters</span><span>{report.meaningfulCount} non-empty lines</span></div>
      </section>
      <section className="validation-panel">
        <div className="validation-icon">{report.warnings.length ? <AlertCircle size={17} /> : <Check size={17} />}</div>
        <div><strong>Document checks</strong><p>{report.warnings.length ? report.warnings.join(" ") : "Basic text checks passed. These checks do not verify machine compatibility or operating safety."}</p></div>
      </section>
    </div>
  );
}
