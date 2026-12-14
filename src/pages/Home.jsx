import { FolderPlus, Cpu, ArrowRight } from "lucide-react";
import ProjectCard from "../components/ProjectCard";

export default function Home({ projects, onOpenProject, onNewProject }) {
  return (
    <div className="page-content home-page">
      <div className="welcome-section">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h1>Welcome to The G Code Lab</h1>
          <p>Design it. Prepare it. Make it.</p>
        </div>

        <button className="secondary-button" onClick={onNewProject}>
          <FolderPlus size={18} />
          Create project
        </button>
      </div>

      <section className="section">
        <div className="section-heading">
          <div>
            <h2>Recent Projects</h2>
            <span>{projects.length} projects</span>
          </div>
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

      <section className="quick-machine">
        <div className="quick-machine-icon">
          <Cpu size={23} />
        </div>
        <div>
          <h3>CNC Machines</h3>
          <p>Configure your machine profiles and settings.</p>
        </div>
      </section>
    </div>
  );
}