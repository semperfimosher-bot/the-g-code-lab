import { Database, Palette, ShieldCheck } from "lucide-react";

export default function SettingsPage({ projectCount, machineCount }) {
  return (
    <div className="page-content">
      <div className="page-heading"><div><span className="eyebrow">PREFERENCES</span><h2>Settings</h2><p>Workspace information and local storage details.</p></div></div>
      <div className="settings-grid">
        <article className="settings-card"><Palette size={21} /><div><h3>Appearance</h3><p>Dark navy, electric blue and brushed chrome.</p></div><span className="settings-status">Active</span></article>
        <article className="settings-card"><Database size={21} /><div><h3>Local workspace</h3><p>{projectCount} projects and {machineCount} machine profiles saved in this browser.</p></div><span className="settings-status">Local</span></article>
        <article className="settings-card"><ShieldCheck size={21} /><div><h3>Privacy</h3><p>This prototype stores workspace data in browser local storage. No account is required.</p></div></article>
      </div>
      <p className="fine-print">Clearing this browser's site data can remove locally stored projects and profiles. Export important files to keep a separate copy.</p>
    </div>
  );
}
