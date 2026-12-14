import { useEffect, useMemo, useState } from "react";
import { FolderPlus, Search } from "lucide-react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import CircuitBackground from "./components/CircuitBackground";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import CncMachines from "./pages/CncMachines";
import Editor from "./pages/Editor";
import SettingsPage from "./pages/Settings";

const PROJECTS_KEY = "g-code-lab-projects-v2";
const MACHINES_KEY = "g-code-lab-machine-profiles";

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `project-${Date.now()}`;
}

export default function App() {
  const [page, setPage] = useState("Home");
  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState(() => readStorage(PROJECTS_KEY, []));
  const [machines, setMachines] = useState(() => readStorage(MACHINES_KEY, []));
  const [activeId, setActiveId] = useState(null);

  useEffect(() => localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects)), [projects]);
  useEffect(() => localStorage.setItem(MACHINES_KEY, JSON.stringify(machines)), [machines]);

  const activeProject = projects.find((project) => project.id === activeId) ?? null;
  const filteredProjects = useMemo(
    () => projects.filter((project) => project.name.toLowerCase().includes(search.toLowerCase())),
    [projects, search],
  );

  function createProject() {
    const name = window.prompt("Name your project");
    if (!name?.trim()) return;
    const project = {
      id: makeId(),
      name: name.trim(),
      type: "Design project",
      updated: "Just now",
      code: "",
    };
    setProjects((current) => [project, ...current]);
    setActiveId(project.id);
    setPage("Editor");
  }

  function updateCode(code) {
    if (!activeId) return;
    setProjects((current) => current.map((project) =>
      project.id === activeId ? { ...project, code, updated: "Saved just now" } : project,
    ));
  }

  function openProject(project) {
    if (!project) {
      setPage("Projects");
      return;
    }
    setActiveId(project.id);
    setPage("Editor");
  }

  function deleteProject(id) {
    setProjects((current) => current.filter((project) => project.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setPage("Projects");
    }
  }

  const content = {
    Home: <Home projects={filteredProjects} onOpenProject={openProject} onNewProject={createProject} />,
    Projects: <Projects projects={filteredProjects} onOpenProject={openProject} onNewProject={createProject} onDeleteProject={deleteProject} />,
    "CNC Machines": <CncMachines machines={machines} onChange={setMachines} />,
    Editor: <Editor project={activeProject} onCodeChange={updateCode} onNewProject={createProject} />,
    Settings: <SettingsPage projectCount={projects.length} machineCount={machines.length} />,
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={setPage} />
      <main className="main-area">
        <CircuitBackground />
        <Topbar page={page} search={search} onSearch={setSearch} onNewProject={createProject} />
        <div className="page-container">{content[page] ?? content.Home}</div>
        <div className="statusbar">
          <span><i className="status-dot" /> LOCAL WORKSPACE</span>
          <span>{projects.length} projects · {machines.length} profiles</span>
        </div>
      </main>
    </div>
  );
}
