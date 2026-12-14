import ProjectCard from "../components/ProjectCard";
import { FolderPlus, Trash2 } from "lucide-react";

export default function Projects({ projects, onOpenProject, onNewProject, onDeleteProject }) {
  return (
    <div className="page-content">
      <div className="page-heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>Projects</h2><p>Your saved work, stored locally in this browser.</p></div><button className="primary-button" onClick={onNewProject}><FolderPlus size={17} /> New project</button></div>
      {projects.length ? <div className="project-grid">{projects.map((project) => <div className="project-item" key={project.id}><ProjectCard project={project} onOpen={() => onOpenProject(project)} /><button className="project-delete" onClick={() => { if (window.confirm(`Delete "${project.name}"?`)) onDeleteProject(project.id); }} aria-label={`Delete ${project.name}`}><Trash2 size={14} /> Delete</button></div>)}</div> : <div className="empty-state"><FolderPlus size={36} /><h3>No projects yet</h3><p>Create a project and it will appear here.</p><button className="primary-button" onClick={onNewProject}>Create project</button></div>}
    </div>
  );
}
