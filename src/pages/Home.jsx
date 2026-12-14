
import { FolderPlus, ArrowRight } from "lucide-react";
import ProjectCard from "../components/ProjectCard";

export default function Home({ projects, onOpenProject, onNewProject }) {
  return (
    <div className="page-content home-page">
      <section className="section">
        <div className="section-heading">
          <button className="text-button" onClick={() => onOpenProject(null)}>
            View all <ArrowRight size={15} />
          </button>
        </div>

        {projects.length ? (
          <div className="project-grid">
            {projects.slice(0, 6).map((project) => (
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
            <h3>Your workspace is ready</h3>
            <p>Create your first project to get started.</p>
            <button className="primary-button" onClick={onNewProject}>
              <FolderPlus size={17} />
              New Project
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
