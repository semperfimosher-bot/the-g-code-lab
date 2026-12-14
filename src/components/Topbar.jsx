import { Search, Plus } from "lucide-react";

export default function Topbar({ search, onSearch, onNewProject }) {
  return (
    <header className="topbar">
      <div className="search-box">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search projects..."
        />
      </div>

      <button className="primary-button" onClick={onNewProject}>
        <Plus size={18} />
        New Project
      </button>
    </header>
  );
}