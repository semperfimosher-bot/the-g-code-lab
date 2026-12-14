import { useRef, useState } from "react";
import { Rotate3D, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

export default function Artwork3D({ artwork = [] }) {
  const [rotation, setRotation] = useState({ x: -22, y: -28 });
  const [zoom, setZoom] = useState(0.9);
  const [depth, setDepth] = useState(18);
  const drag = useRef(null);
  const sceneItems = artwork.filter((item) => ["rect", "ellipse", "line"].includes(item.type));

  function pointerDown(event) {
    drag.current = { x: event.clientX, y: event.clientY, rotation };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event) {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    setRotation({ x: Math.max(-80, Math.min(80, drag.current.rotation.x + dy * 0.55)), y: drag.current.rotation.y + dx * 0.55 });
  }
  function reset() { setRotation({ x: -22, y: -28 }); setZoom(0.9); }

  return (
    <section className="scene3d-panel">
      <div className="scene3d-toolbar">
        <div><span className="eyebrow">3D OBJECT STUDIO</span><strong>Interactive dimensional scene</strong><small>Drag to orbit · scroll or use controls to zoom</small></div>
        <div className="scene3d-actions">
          <button onClick={() => setZoom((value) => Math.min(1.55, value + 0.12))} aria-label="Zoom in"><ZoomIn size={15}/></button>
          <button onClick={() => setZoom((value) => Math.max(0.45, value - 0.12))} aria-label="Zoom out"><ZoomOut size={15}/></button>
          <button onClick={reset}><RotateCcw size={15}/> Reset view</button>
        </div>
      </div>
      <div className="scene3d-stage" onWheel={(event) => setZoom((value) => Math.max(0.45, Math.min(1.55, value - event.deltaY * 0.0007)))}>
        <div className="scene3d-grid" aria-hidden="true"/>
        <div className="scene3d-camera" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} style={{ transform: `translate(-50%,-50%) scale(${zoom}) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }}>
          <div className="scene3d-board">
            {sceneItems.map((item) => {
              const style = { left: `${(item.x ?? item.x1 ?? 0) / 10}%`, top: `${(item.y ?? item.y1 ?? 0) / 6.5}%`, width: `${Math.max(2, (item.width ?? Math.abs((item.x2 ?? 0) - (item.x1 ?? 0)) ?? 30) / 10)}%`, height: `${Math.max(2, (item.height ?? Math.abs((item.y2 ?? 0) - (item.y1 ?? 0)) ?? 30) / 6.5)}%`, "--object-color": item.color || "#48a8ff", "--object-depth": `${depth}px` };
              return <div key={item.id} className={`scene3d-object ${item.type}`} style={style}><span/><i/><b/></div>;
            })}
          </div>
        </div>
        <div className="scene3d-axis"><span>X</span><span>Y</span><span>Z</span></div>
        {!sceneItems.length && <div className="scene3d-empty"><Rotate3D size={28}/><strong>Your 3D scene is ready</strong><span>Add rectangles, ellipses, or lines in 2D Design to see dimensional objects here.</span></div>}
      </div>
      <div className="scene3d-footer"><span><i/> REAL-TIME 3D VIEW</span><label>Object depth <input type="range" min="6" max="42" value={depth} onChange={(event) => setDepth(Number(event.target.value))}/><strong>{depth}px</strong></label><span>{sceneItems.length} dimensional objects</span></div>
      <p className="scene3d-note">This is an interactive visual modeling view of your artwork. It does not produce machine instructions or control equipment.</p>
    </section>
  );
}
