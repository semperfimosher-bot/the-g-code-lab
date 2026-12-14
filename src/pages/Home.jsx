import { FolderPlus, Sparkles, Workflow } from "lucide-react";

export default function Home({ onNewProject }) {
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
    </div>
  );
}
