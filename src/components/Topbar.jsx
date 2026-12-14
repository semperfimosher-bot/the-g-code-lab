import { Plus, Search } from "lucide-react";

export default function Topbar({ search, onSearch, onNewProject, page }) {
  return (
    <header className="topbar">
      <div className="topbar-heading">
        <span className="topbar-kicker">THE G CODE LAB / WORKSPACE</span>
        <h1 className="topbar-title">{page === "Home" ? "Welcome to The G Code Lab" : page}</h1>
      </div>
      <div className="topbar-actions">
        {page !== "Settings" && (
          <label className="search-box">
            <Search size={16} />
            <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search projects" aria-label="Search projects" />
            <kbd>/</kbd>
          </label>
        )}
        <button className="primary-button topbar-create" onClick={onNewProject}><Plus size={16} /> New project</button>
      </div>
    </header>
  );
}
