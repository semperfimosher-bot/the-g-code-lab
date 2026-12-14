import { useRef } from "react";
import ProjectCard from "../components/ProjectCard";
import { Copy, FileDown, FileUp, FolderPlus, Pencil, Trash2 } from "lucide-react";

export default function Projects({ projects, onOpenProject, onNewProject, onDeleteProject, onRenameProject, onDuplicateProject, onImportProject }) {
  const importRef = useRef(null);
  return (
    <div className="page-content">
      <div className="page-heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>Projects</h2><p>Your saved designs and documents, stored locally in this browser.</p></div><div className="heading-actions"><button className="secondary-button" onClick={() => importRef.current?.click()}><FileUp size={15} /> Import project</button><input ref={importRef} className="visually-hidden" type="file" accept=".json,.gclab.json" onChange={(event) => { const file = event.target.files?.[0]; if (file) onImportProject(file); event.target.value = ""; }} /><button className="primary-button" onClick={onNewProject}><FolderPlus size={17} /> New project</button></div></div>
      {projects.length ? <div className="project-grid">{projects.map((project) => <div className="project-item" key={project.id}><ProjectCard project={project} onOpen={() => onOpenProject(project)} /><div className="project-management-actions"><button onClick={() => onRenameProject(project.id)} aria-label={`Rename ${project.name}`}><Pencil size={13} /> Rename</button><button onClick={() => onDuplicateProject(project.id)} aria-label={`Duplicate ${project.name}`}><Copy size={13} /> Duplicate</button><button onClick={() => { const blob = new Blob([JSON.stringify({ format: "gclab-project", version: 1, project }, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${project.name}.gclab.json`; anchor.click(); URL.revokeObjectURL(url); }}><FileDown size={13} /> Export</button><button className="danger" onClick={() => { if (window.confirm(`Delete "${project.name}"?`)) onDeleteProject(project.id); }} aria-label={`Delete ${project.name}`}><Trash2 size={13} /> Delete</button></div></div>)}</div> : <div className="empty-state"><FolderPlus size={36} /><h3>No projects yet</h3><p>Create a project and it will appear here.</p><button className="primary-button" onClick={onNewProject}>Create project</button></div>}
    </div>
  );
}
