
import {
  House,
  Folder,
  Settings2,
  DraftingCompass,
  Settings,
} from "lucide-react";

import logo from "../assets/g-code-lab-logo.png";

const navigation = [
  { name: "Home", icon: House },
  { name: "Projects", icon: Folder },
  { name: "CNC Machines", icon: Settings2 },
  { name: "Editor", icon: DraftingCompass },
];

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <img
          className="brand-logo"
          src={logo}
          alt="The G Code Lab"
        />
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">WORKSPACE</span>

        <nav className="navigation">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => onNavigate(name)}
            >
              <Icon size={19} />
              <span>{name}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button
          className={`nav-item ${page === "Settings" ? "active" : ""}`}
          onClick={() => onNavigate("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-version">
          THE G CODE LAB · v0.1.0
        </div>
      </div>
    </aside>
  );
}
