import { ArrowUpRight, MoreHorizontal, Workflow } from "lucide-react";

export default function ProjectCard({ project, onOpen }) {
  return (
    <button className="project-card" onClick={onOpen}>
      <div className="project-preview">
        <div className="preview-window">
          <div className="preview-dots">
            <i />
            <i />
            <i />
          </div>

          <div className="preview-art">
            <Workflow size={48} strokeWidth={1.3} />
          </div>
        </div>
      </div>

      <div className="project-card-body">
        <div className="project-card-heading">
          <div>
            <h3>{project.name}</h3>
            <p>{project.type}</p>
          </div>
          <MoreHorizontal size={19} />
        </div>

        <div className="project-card-footer">
          <span>{project.updated}</span>
          <ArrowUpRight size={17} />
        </div>
      </div>
    </button>
  );
}