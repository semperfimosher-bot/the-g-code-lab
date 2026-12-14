import { useState } from "react";
import { Cpu, Plus, Trash2 } from "lucide-react";

export default function CncMachines({ machines, onChange }) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState("Router");
  function addProfile(event) {
    event.preventDefault();
    if (!name.trim()) return;
    onChange((current) => [{ id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), name: name.trim(), kind }, ...current]);
    setName("");
  }
  return (
    <div className="page-content">
      <div className="page-heading"><div><span className="eyebrow">CONFIGURATION LIBRARY</span><h2>CNC Machines</h2><p>Keep named machine profiles organized in this workspace.</p></div></div>
      <form className="profile-form" onSubmit={addProfile}>
        <div className="field-group"><label htmlFor="profile-name">Profile name</label><input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Workshop router" maxLength={48} required /></div>
        <div className="field-group"><label htmlFor="profile-kind">Category</label><select id="profile-kind" value={kind} onChange={(event) => setKind(event.target.value)}><option>Router</option><option>Mill</option><option>Laser</option><option>Other</option></select></div>
        <button className="primary-button" type="submit"><Plus size={16} /> Add profile</button>
      </form>
      {machines.length ? <div className="profile-list">{machines.map((machine) => <article className="profile-card" key={machine.id}><div className="profile-icon"><Cpu size={20} /></div><div className="profile-copy"><strong>{machine.name}</strong><span>{machine.kind} profile · Local only</span></div><button className="icon-button danger" aria-label={`Delete ${machine.name}`} onClick={() => onChange((current) => current.filter((item) => item.id !== machine.id))}><Trash2 size={16} /></button></article>)}</div> : <div className="empty-state"><Cpu size={34} /><h3>No profiles saved</h3><p>Add a profile name to keep your workspace organized.</p></div>}
      <p className="fine-print">Profiles are organizational records only. This version does not connect to or control physical equipment.</p>
    </div>
  );
}
