import { useEffect, useMemo, useRef, useState } from "react";
import { Rotate3D, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const hexToRgb = (hex) => {
  const value = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#48a8ff";
  return [1, 3, 5].map((index) => parseInt(value.slice(index, index + 2), 16));
};
const shade = (hex, amount) => {
  const rgb = hexToRgb(hex).map((value) => clamp(Math.round(value * amount), 0, 255));
  return "#" + rgb.map((value) => value.toString(16).padStart(2, "0")).join("");
};

function makeFaces(item, depth) {
  const z0 = 0;
  const z1 = depth / 22;
  const x = (value) => value / 100 - 5;
  const y = (value) => 3.25 - value / 100;
  const color = item.color || "#48a8ff";
  if (item.type === "rect") {
    const x0 = x(item.x), x1 = x(item.x + item.width);
    const y0 = y(item.y), y1 = y(item.y + item.height);
    const a = [x0,y0,z0], b = [x1,y0,z0], c = [x1,y1,z0], d = [x0,y1,z0];
    const A = [x0,y0,z1], B = [x1,y0,z1], C = [x1,y1,z1], D = [x0,y1,z1];
    return [
      { points:[A,B,C,D], color:shade(color,1.12) },
      { points:[a,b,B,A], color:shade(color,.62) },
      { points:[b,c,C,B], color:shade(color,.78) },
      { points:[c,d,D,C], color:shade(color,.56) },
      { points:[d,a,A,D], color:shade(color,.88) },
    ];
  }
  if (item.type === "ellipse") {
    const cx = x(item.x + item.width / 2), cy = y(item.y + item.height / 2);
    const rx = item.width / 200, ry = item.height / 200;
    const bottom = [], top = [];
    for (let i = 0; i < 40; i += 1) {
      const angle = i / 40 * Math.PI * 2;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      bottom.push([px,py,z0]); top.push([px,py,z1]);
    }
    const faces = [{ points:top, color:shade(color,1.12) }];
    for (let i = 0; i < bottom.length; i += 1) {
      const next = (i + 1) % bottom.length;
      faces.push({ points:[bottom[i],bottom[next],top[next],top[i]], color:shade(color,.58 + .28 * Math.abs(Math.sin(i / 40 * Math.PI * 2))) });
    }
    return faces;
  }
  if (item.type === "line") {
    const x1 = x(item.x1), y1 = y(item.y1), x2 = x(item.x2), y2 = y(item.y2);
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx,dy) || 1;
    const ox = -dy / length * .045, oy = dx / length * .045;
    const pts = [[x1+ox,y1+oy],[x2+ox,y2+oy],[x2-ox,y2-oy],[x1-ox,y1-oy]];
    return [
      { points:pts.map(([px,py])=>[px,py,z1]), color:shade(color,1.12) },
      { points:pts.map(([px,py])=>[px,py,z0]), color:shade(color,.62) },
      ...pts.map((point,index)=>{const next=pts[(index+1)%4];return {points:[[point[0],point[1],z0],[next[0],next[1],z0],[next[0],next[1],z1],[point[0],point[1],z1]],color:shade(color,.7)};}),
    ];
  }
  return [];
}

function cameraPoint(point, rotation) {
  const [x,y,z] = point;
  const cy = Math.cos(rotation.y), sy = Math.sin(rotation.y);
  const cx = Math.cos(rotation.x), sx = Math.sin(rotation.x);
  const rx = x * cy + z * sy;
  const rz = -x * sy + z * cy;
  return [rx, y * cx - rz * sx, y * sx + rz * cx];
}

function renderScene(canvas, artwork, rotation, zoom, depth) {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(ratio,0,0,ratio,0,0);
  const w = rect.width, h = rect.height;
  context.clearRect(0,0,w,h);
  const focal = Math.min(w,h) * .95 * zoom;
  const distance = 16;
  const project = (point) => {
    const [px,py,pz] = cameraPoint(point,rotation);
    const scale = focal / Math.max(3, distance - pz);
    return { x:w/2 + px*scale, y:h/2 - py*scale, z:pz };
  };
  context.strokeStyle = "rgba(100,166,214,.13)";
  context.lineWidth = 1;
  for (let i=-8;i<=8;i+=1) {
    const a=project([i*.7,-3.6,-5]), b=project([i*.7,-3.6,5]);
    const c=project([-5,-3.6,i*.7]), d=project([5,-3.6,i*.7]);
    context.beginPath();context.moveTo(a.x,a.y);context.lineTo(b.x,b.y);context.stroke();
    context.beginPath();context.moveTo(c.x,c.y);context.lineTo(d.x,d.y);context.stroke();
  }
  const faces = artwork.flatMap((item) => makeFaces(item,depth).map((face) => {
    const points = face.points.map(project);
    return {...face,points,depth:points.reduce((sum,p)=>sum+p.z,0)/points.length};
  })).sort((a,b)=>a.depth-b.depth);
  for (const face of faces) {
    if (!face.points.length) continue;
    context.beginPath();
    context.moveTo(face.points[0].x,face.points[0].y);
    for (let i=1;i<face.points.length;i+=1) context.lineTo(face.points[i].x,face.points[i].y);
    context.closePath();
    context.fillStyle=face.color;
    context.fill();
    context.strokeStyle="rgba(5,15,26,.72)";
    context.lineWidth=1;
    context.stroke();
  }
  context.fillStyle="#9cc8eb";
  context.font="10px Inter, sans-serif";
  context.fillText("X / Y / Z · ORBIT VIEW",14,h-16);
}

export default function Artwork3D({ artwork = [] }) {
  const canvasRef = useRef(null);
  const drag = useRef(null);
  const [rotation,setRotation] = useState({x:-.55,y:-.62});
  const [zoom,setZoom] = useState(1);
  const [depth,setDepth] = useState(18);
  const supported = useMemo(()=>artwork.filter((item)=>["rect","ellipse","line"].includes(item.type)),[artwork]);

  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas) return undefined;
    const draw=()=>renderScene(canvas,supported,rotation,zoom,depth);
    draw();
    const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(draw):null;
    observer?.observe(canvas);
    window.addEventListener("resize",draw);
    return ()=>{observer?.disconnect();window.removeEventListener("resize",draw);};
  },[supported,rotation,zoom,depth]);

  function reset(){setRotation({x:-.55,y:-.62});setZoom(1);}
  function pointerDown(event){drag.current={x:event.clientX,y:event.clientY,rotation};event.currentTarget.setPointerCapture(event.pointerId);}
  function pointerMove(event){
    if(!drag.current)return;
    const dx=event.clientX-drag.current.x,dy=event.clientY-drag.current.y;
    setRotation({x:clamp(drag.current.rotation.x+dy*.008,-1.45,1.45),y:drag.current.rotation.y+dx*.008});
  }

  return <section className="scene3d-panel">
    <div className="scene3d-toolbar">
      <div><span className="eyebrow">3D OBJECT STUDIO</span><strong>Extruded artwork geometry</strong><small>Drag to orbit · use controls to zoom · shapes are rendered as volumetric geometry</small></div>
      <div className="scene3d-actions">
        <button onClick={()=>setZoom((value)=>Math.min(1.8,value+.12))} aria-label="Zoom in"><ZoomIn size={15}/></button>
        <button onClick={()=>setZoom((value)=>Math.max(.45,value-.12))} aria-label="Zoom out"><ZoomOut size={15}/></button>
        <button onClick={reset}><RotateCcw size={15}/> Reset view</button>
      </div>
    </div>
    <div className="scene3d-stage">
      <canvas ref={canvasRef} className="scene3d-canvas" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onWheel={(event)=>setZoom((value)=>clamp(value-event.deltaY*.001,.45,1.8))} aria-label="Interactive 3D geometry viewport"/>
      {!supported.length && <div className="scene3d-empty"><Rotate3D size={28}/><strong>Your 3D workspace is ready</strong><span>Add rectangles, ellipses, or lines in 2D Design to create extruded 3D objects here.</span></div>}
    </div>
    <div className="scene3d-footer"><span><i/> LIVE 3D GEOMETRY</span><label>Object depth <input type="range" min="6" max="42" value={depth} onChange={(event)=>setDepth(Number(event.target.value))}/><strong>{depth}px</strong></label><span>{supported.length} objects · {supported.reduce((sum,item)=>sum+(item.type==="ellipse"?42:item.type==="rect"?5:6),0)} faces</span></div>
    <p className="scene3d-note">The 3D studio builds and renders volumetric visual shapes from supported 2D artwork. It is a design viewport, not a physical machine simulation.</p>
  </section>;
}
