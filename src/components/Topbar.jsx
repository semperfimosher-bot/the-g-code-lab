export default function Topbar({ page }) {
  return (
    <header className="topbar">
      <div className="topbar-heading">
        <span className="topbar-kicker">THE G CODE LAB / WORKSPACE</span>
        <h1 className="topbar-title">{page === "Home" ? "Welcome to The G Code Lab" : page}</h1>
      </div>
    </header>
  );
}
