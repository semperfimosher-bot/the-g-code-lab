import { DraftingCompass, Box, Code2 } from "lucide-react";

export default function Editor() {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">DESIGN WORKSPACE</span>
          <h1>Editor</h1>
          <p>Your CNC design and preparation workspace.</p>
        </div>
      </div>

      <div className="editor-options">
        <div className="editor-option">
          <DraftingCompass size={32} />
          <h3>2D Design</h3>
          <p>Create and edit two-dimensional designs.</p>
          <span>Coming in the next development stage</span>
        </div>

        <div className="editor-option">
          <Box size={32} />
          <h3>3D Design</h3>
          <p>View and work with three-dimensional models.</p>
          <span>Coming in the next development stage</span>
        </div>

        <div className="editor-option">
          <Code2 size={32} />
          <h3>G-code Editor</h3>
          <p>View and edit CNC program files.</p>
          <span>Coming in the next development stage</span>
        </div>
      </div>
    </div>
  );
}