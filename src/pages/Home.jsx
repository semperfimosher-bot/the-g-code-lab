import { ArrowRight, FolderPlus, Sparkles } from "lucide-react";
import ProjectCard from "../components/ProjectCard";

export default function Home({ projects, onOpenProject, onNewProject }) {
  return (
    <div className="page-content home-page">
      <section className="welcome-card">
        <div className="welcome-glow" />
        <div className="welcome-copy"><span className="eyebrow"><Sparkles size={13} /> YOUR CREATIVE WORKSPACE</span><h2>Make room for your next idea.</h2><p>A focused place to organize projects and work with design files.</p><button className="primary-button" onClick={onNewProject}><FolderPlus size={17} /> Create a project</button></div>
        <div className="welcome-art" aria-hidden="true"><div className="art-ring ring-one" /><div className="art-ring ring-two" /><div className="art-core">G</div></div>
      </section>
      <section className="section">
        <div className="section-heading"><div><h2>Recent projects</h2><span>{projects.length} saved</span></div><button className="text-button" onClick={() => onOpenProject(null)}>View all <ArrowRight size={15} /></button></div>
        {projects.length ? <div className="project-grid">{projects.slice(0, 3).map((project) => <ProjectCard key={project.id} project={project} onOpen={() => onOpenProject(project)} />)}</div> : <div className="empty-state"><FolderPlus size={34} /><h3>Your workspace is ready</h3><p>Create your first project to get started.</p><button className="primary-button" onClick={onNewProject}>New project</button></div>}
      </section>
    </div>
  );
}
