import { useEffect, useMemo, useRef, useState } from "react";
import { getUpload, saveUpload } from "../lib/fileStore";
import { Circle, ImagePlus, Minus, MousePointer2, Square, Type, Trash2 } from "lucide-react";

const makeId = () => globalThis.crypto?.randomUUID?.() ?? `shape-${Date.now()}`;

export default function DrawingCanvas({ artwork = [], onChange }) {
  const [tool, setTool] = useState("select");
  const [selectedId, setSelectedId] = useState(null);
  const [color, setColor] = useState("#48a8ff");
  const [status, setStatus] = useState("Choose a tool, then click the canvas to add an element.");
  const [resolvedImages, setResolvedImages] = useState({});
  const artworkRef = useRef(artwork);
  artworkRef.current = artwork;
  const imageRefs = useMemo(() => artwork.filter((item) => item.type === "image" && item.uploadId).map((item) => item.id + ":" + item.uploadId).join("|"), [artwork]);

  useEffect(() => {
    let active = true;
    const urls = [];
    Promise.all(artworkRef.current.filter((item) => item.type === "image" && item.uploadId).map(async (item) => {
      try {
        const record = await getUpload(item.uploadId);
        if (!record?.blob) return null;
        const url = URL.createObjectURL(record.blob);
        urls.push(url);
        return [item.id, url];
      } catch { return null; }
    })).then((entries) => {
      if (active) setResolvedImages(Object.fromEntries(entries.filter(Boolean)));
    });
    return () => { active = false; urls.forEach((url) => URL.revokeObjectURL(url)); };
  }, [imageRefs]);
  const imageInput = useRef(null);
  const drag = useRef(null);

  function point(event) {
    const surface = event.currentTarget.ownerSVGElement ?? event.currentTarget;
    const bounds = surface.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1000, ((event.clientX - bounds.left) / bounds.width) * 1000)), y: Math.max(0, Math.min(650, ((event.clientY - bounds.top) / bounds.height) * 650)) };
  }

  function addAt(event) {
    if (tool === "select") return;
    const p = point(event);
    if (tool === "text") {
      const value = window.prompt("Text to add to your artwork", "Your text");
      if (!value) return;
      const item = { id: makeId(), type: "text", x: p.x, y: p.y, text: value, color, size: 38 };
      onChange([...artwork, item]); setSelectedId(item.id); setTool("select"); return;
    }
    const item = tool === "rect"
      ? { id: makeId(), type: "rect", x: p.x - 65, y: p.y - 42, width: 130, height: 84, color }
      : tool === "ellipse"
        ? { id: makeId(), type: "ellipse", x: p.x - 55, y: p.y - 55, width: 110, height: 110, color }
        : { id: makeId(), type: "line", x1: p.x - 65, y1: p.y, x2: p.x + 65, y2: p.y, color };
    onChange([...artwork, item]); setSelectedId(item.id); setTool("select");
  }

  function beginMove(event, item) {
    event.stopPropagation();
    const p = point(event);
    setSelectedId(item.id);
    drag.current = { id: item.id, x: p.x, y: p.y };
    event.currentTarget.ownerSVGElement?.setPointerCapture?.(event.pointerId);
  }

  function move(event) {
    if (!drag.current) return;
    const p = point(event);
    const dx = p.x - drag.current.x;
    const dy = p.y - drag.current.y;
    const id = drag.current.id;
    onChange(artwork.map((item) => {
      if (item.id !== id) return item;
      if (item.type === "line") return { ...item, x1: item.x1 + dx, y1: item.y1 + dy, x2: item.x2 + dx, y2: item.y2 + dy };
      return { ...item, x: item.x + dx, y: item.y + dy };
    }));
    drag.current = { ...drag.current, x: p.x, y: p.y };
  }

  async function addImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setStatus("Choose an image file."); event.target.value = ""; return; }
    try {
      setStatus("Adding image to your local library…");
      const record = await saveUpload(file);
      const item = { id: makeId(), type: "image", x: 150, y: 100, width: 700, height: 450, uploadId: record.id, name: file.name };
      onChange([...artwork, item]);
      setSelectedId(item.id);
      setStatus("Added " + file.name + " from your local image library.");
    } catch {
      setStatus("Could not save this image. Check your browser storage space and try again.");
    } finally {
      event.target.value = "";
    }
  }

  function updateSelected(patch) {
    onChange(artwork.map((item) => item.id === selectedId ? { ...item, ...patch } : item));
  }

  const selected = artwork.find((item) => item.id === selectedId);
  const tools = [
    ["select", "Select", MousePointer2], ["rect", "Rectangle", Square],
    ["ellipse", "Ellipse", Circle], ["line", "Line", Minus], ["text", "Text", Type],
  ];

  return (
    <section className="drawing-workspace">
      <div className="drawing-toolbar">
        <div className="drawing-tool-group">{tools.map(([id, label, Icon]) => <button key={id} className={tool === id ? "active" : ""} onClick={() => setTool(id)} title={label} aria-label={label}><Icon size={16} /><span>{label}</span></button>)}</div>
        <div className="drawing-tool-actions">
          <label className="drawing-color" title="Element color"><span>COLOR</span><input type="color" value={color} onChange={(event) => { setColor(event.target.value); if (selected) updateSelected({ color: event.target.value }); }} /></label>
          <button onClick={() => imageInput.current?.click()}><ImagePlus size={15} /> Image</button>
          <input ref={imageInput} className="visually-hidden" type="file" accept="image/*" onChange={addImage} />
          <button disabled={!selected} onClick={() => { onChange(artwork.filter((item) => item.id !== selectedId)); setSelectedId(null); }}><Trash2 size={15} /> Delete</button>
        </div>
      </div>
      <div className="drawing-stage">
        <svg viewBox="0 0 1000 650" role="img" aria-label="2D artwork drawing board" onClick={addAt} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
          <defs><pattern id="drawing-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M 25 0 L 0 0 0 25" fill="none" stroke="#7893ad" strokeOpacity=".12" strokeWidth="1" /></pattern></defs>
          <rect width="1000" height="650" fill="#081421" />
          <rect width="1000" height="650" fill="url(#drawing-grid)" />
          {artwork.map((item) => {
            const common = { onPointerDown: (event) => beginMove(event, item), style: { cursor: "move" } };
            const outline = selectedId === item.id ? "#e5f5ff" : "transparent";
            if (item.type === "rect") return <g key={item.id} {...common}><rect x={item.x} y={item.y} width={item.width} height={item.height} rx="3" fill={item.color} fillOpacity=".2" stroke={item.color} strokeWidth="4" /><rect x={item.x - 4} y={item.y - 4} width={item.width + 8} height={item.height + 8} fill="none" stroke={outline} strokeDasharray="7 5" /></g>;
            if (item.type === "ellipse") return <g key={item.id} {...common}><ellipse cx={item.x + item.width / 2} cy={item.y + item.height / 2} rx={item.width / 2} ry={item.height / 2} fill={item.color} fillOpacity=".18" stroke={item.color} strokeWidth="4" /><ellipse cx={item.x + item.width / 2} cy={item.y + item.height / 2} rx={item.width / 2 + 5} ry={item.height / 2 + 5} fill="none" stroke={outline} strokeDasharray="7 5" /></g>;
            if (item.type === "line") return <line key={item.id} {...common} x1={item.x1} y1={item.y1} x2={item.x2} y2={item.y2} stroke={item.color} strokeWidth="5" strokeLinecap="round" />;
            if (item.type === "text") return <text key={item.id} {...common} x={item.x} y={item.y} fill={item.color} fontSize={item.size} fontWeight="600">{item.text}</text>;
            if (item.type === "image") return <image key={item.id} {...common} href={item.src || resolvedImages[item.id] || ""} x={item.x} y={item.y} width={item.width} height={item.height} preserveAspectRatio="xMidYMid meet" />;
            return null;
          })}
          {selected && <text x="18" y="28" fill="#a8c9e8" fontSize="13">SELECTED · {selected.type.toUpperCase()}</text>}
        </svg>
      </div>
      <div className="drawing-footer"><span>{artwork.length} elements · 2D canvas</span><span>{status}</span></div>
    </section>
  );
}
