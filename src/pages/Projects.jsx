import ProjectCard from "../components/ProjectCard";
import { FolderPlus } from "lucide-react";

export default function Projects({ projects, onOpenProject, onNewProject }) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h1>Projects</h1>
          <p>Manage your CNC design projects.</p>
        </div>

        <button className="primary-button" onClick={onNewProject}>
          <FolderPlus size={18} />
          New Project
        </button>
      </div>

      {projects.length ? (
        <div className="project-grid">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={() => onOpenProject(project)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <FolderPlus size={36} />
          <h3>No projects yet</h3>
          <p>Your projects will appear here.</p>
        </div>
      )}
    </div>
  );
}