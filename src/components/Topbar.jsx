
import { Search, Plus } from "lucide-react";

export default function Topbar({ search, onSearch, onNewProject, page }) {
  return (
    <header className="topbar">
      <h1 className="topbar-title">
        {page === "Home" ? "Welcome to The G Code Lab" : page}
      </h1>

      <div className="topbar-actions">
        <div className="search-box">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search projects..."
          />
        </div>
      </div>
    </header>
  );
}
