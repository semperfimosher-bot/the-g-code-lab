import { Box, Code2, Folder, House, Settings, SlidersHorizontal } from "lucide-react";
import logo from "../assets/g-code-lab-logo.png";

const navigation = [
  { name: "Home", icon: House },
  { name: "Projects", icon: Folder },
  { name: "Editor", icon: Code2 },
  { name: "CNC Machines", icon: SlidersHorizontal },
];

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => onNavigate("Home")} aria-label="Go to home">
        <img className="brand-logo" src={logo} alt="" />
        <span className="brand-copy"><strong>G CODE LAB</strong><small>DESIGN WORKSPACE</small></span>
      </button>
      <div className="sidebar-section">
        <span className="sidebar-label">WORKSPACE</span>
        <nav className="navigation" aria-label="Main navigation">
          {navigation.map(({ name, icon: Icon }) => (
            <button key={name} className={`nav-item ${page === name ? "active" : ""}`} onClick={() => onNavigate(name)} aria-current={page === name ? "page" : undefined}>
              <Icon size={18} strokeWidth={1.8} /><span>{name}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="sidebar-bottom">
        <button className={`nav-item ${page === "Settings" ? "active" : ""}`} onClick={() => onNavigate("Settings")} aria-current={page === "Settings" ? "page" : undefined}>
          <Settings size={18} strokeWidth={1.8} /><span>Settings</span>
        </button>
        <div className="sidebar-version"><span className="version-mark"><Box size={12} /></span> THE G CODE LAB <span>v0.2.0</span></div>
      </div>
    </aside>
  );
}
