import { ArrowRight, Boxes, Code2, FolderPlus, Sparkles, Workflow } from "lucide-react";
import ProjectCard from "../components/ProjectCard";

export default function Home({ projects, onOpenProject, onNewProject }) {
  return (
    <div className="page-content home-page">
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="eyebrow"><Sparkles size={13} /> YOUR CREATIVE WORKSPACE</span>
          <h2>Big ideas start<br />with a clean workspace.</h2>
          <p>Bring your projects together, shape your designs, and keep every file organized in one focused place.</p>
          <button className="primary-button" onClick={onNewProject}><FolderPlus size={17} /> Start a new project</button>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-ring ring-one" />
          <div className="art-ring ring-two" />
          <div className="art-core"><Workflow size={39} strokeWidth={1.5} /></div>
        </div>
      </section>

      <section className="home-metrics" aria-label="Workspace overview">
        <article className="home-metric"><div className="home-metric-icon"><Boxes size={19} /></div><div><strong>{projects.length}</strong><span>PROJECTS IN WORKSPACE</span></div></article>
        <article className="home-metric"><div className="home-metric-icon"><Code2 size={19} /></div><div><strong>{projects.filter((project) => project.code?.trim()).length}</strong><span>PROJECTS WITH FILE CONTENT</span></div></article>
        <article className="home-metric"><div className="home-metric-icon"><Sparkles size={19} /></div><div><strong>READY</strong><span>YOUR CREATIVE SPACE</span></div></article>
      </section>

      <section className="section">
        <div className="section-heading"><div><h2>Pick up where you left off</h2><span>{projects.length} saved</span></div><button className="text-button" onClick={() => onOpenProject(null)}>All projects <ArrowRight size={15} /></button></div>
        <p className="home-section-intro">Your latest work, right where you need it.</p>
        {projects.length ? (
          <div className="project-grid">{projects.slice(0, 3).map((project) => <ProjectCard key={project.id} project={project} onOpen={() => onOpenProject(project)} />)}</div>
        ) : (
          <div className="home-empty"><div className="home-empty-inner"><div className="home-empty-icon"><FolderPlus size={27} /></div><div><h3>Your next great project starts here.</h3><p>Create a workspace for your ideas and keep everything together as you build.</p><button className="primary-button" onClick={onNewProject}><FolderPlus size={16} /> Create your first project</button></div></div></div>
        )}
      </section>
    </div>
  );
}
