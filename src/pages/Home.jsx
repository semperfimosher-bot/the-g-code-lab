import { ArrowUpRight, Code2, Cpu, Sparkles, Workflow } from "lucide-react";

export default function Home({ onNewProject }) {
  return (
    <div className="page-content home-page">
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="eyebrow"><Sparkles size={13} /> THE G CODE LAB · CREATIVE WORKSPACE</span>
          <h2>Design boldly.<br /><span>Build with precision.</span></h2>
          <p>Your ideas deserve a powerful place to take shape. Start a project, bring your files together, and keep your creative workflow moving.</p>
          <div className="welcome-actions">
            <button className="primary-button" onClick={onNewProject}>Create a project <ArrowUpRight size={17} /></button>
            <span className="welcome-live"><i /> WORKSPACE READY</span>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-ring ring-one" />
          <div className="art-ring ring-two" />
          <div className="art-core"><Workflow size={43} strokeWidth={1.5} /></div>
          <div className="welcome-float float-top"><Code2 size={14} /><span>DESIGN</span></div>
          <div className="welcome-float float-bottom"><Cpu size={14} /><span>CREATE</span></div>
          <div className="welcome-orbit-dot" />
        </div>
        <span className="welcome-card-index">GCL / 001</span>
      </section>
    </div>
  );
}
