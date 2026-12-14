import { useEffect, useState } from "react";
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
const ACTIVE_PROJECT_KEY = "g-code-lab-active-project";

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
  const [projects, setProjects] = useState(() => readStorage(PROJECTS_KEY, []));
  const [machines, setMachines] = useState(() => readStorage(MACHINES_KEY, []));
  const [activeId, setActiveId] = useState(() => readStorage(ACTIVE_PROJECT_KEY, null));
  const [storageWarning, setStorageWarning] = useState("");

  useEffect(() => {
    try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects)); setStorageWarning(""); }
    catch { setStorageWarning("Project storage is full or unavailable. Export your work to keep a backup."); }
  }, [projects]);
  useEffect(() => { try { localStorage.setItem(MACHINES_KEY, JSON.stringify(machines)); } catch { /* optional profile cache */ } }, [machines]);
  useEffect(() => {
    try { if (activeId) localStorage.setItem(ACTIVE_PROJECT_KEY, JSON.stringify(activeId)); else localStorage.removeItem(ACTIVE_PROJECT_KEY); }
    catch { /* selection can be restored manually */ }
  }, [activeId]);

  const activeProject = projects.find((project) => project.id === activeId) ?? null;

  function createProject(nameFromImport, initialData = {}) {
    const name = (nameFromImport || ("Untitled project " + (projects.length + 1))).trim();
    const project = {
      id: makeId(), name, type: "Design project",
      createdAt: Date.now(), updatedAt: Date.now(), code: "", artwork: [],
      ...initialData,
    };
    setProjects((current) => [project, ...current]);
    setActiveId(project.id);
    setPage("Editor");
  }

  function updateProject(patch) {
    if (!activeId) return;
    setProjects((current) => current.map((project) => project.id === activeId
      ? { ...project, ...patch, updatedAt: Date.now() }
      : project));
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

  function renameProject(id) {
    const project = projects.find((item) => item.id === id);
    if (!project) return;
    const name = window.prompt("Rename project", project.name);
    if (name?.trim()) setProjects((current) => current.map((item) =>
      item.id === id ? { ...item, name: name.trim(), updatedAt: Date.now() } : item));
  }

  function duplicateProject(id) {
    const source = projects.find((item) => item.id === id);
    if (!source) return;
    const copy = { ...source, id: makeId(), name: `${source.name} copy`, createdAt: Date.now(), updatedAt: Date.now(), artwork: [...(source.artwork ?? [])] };
    setProjects((current) => [copy, ...current]);
  }

  function importProject(file) {
    file.text().then((contents) => {
      try {
        const parsed = JSON.parse(contents);
        if (!parsed || parsed.format !== "gclab-project" || !parsed.project?.name) throw new Error("Invalid project file");
        const imported = { ...parsed.project, id: makeId(), createdAt: Date.now(), updatedAt: Date.now(), artwork: Array.isArray(parsed.project.artwork) ? parsed.project.artwork : [] };
        setProjects((current) => [imported, ...current]);
        setActiveId(imported.id);
        setPage("Editor");
      } catch {
        window.alert("That file is not a valid G Code Lab project.");
      }
    });
  }

  const content = {
    Home: <Home onCreateProject={createProject} onDesign={() => activeProject ? setPage("Editor") : createProject()} />,
    Projects: <Projects projects={projects} onOpenProject={openProject} onNewProject={createProject} onDeleteProject={deleteProject} onRenameProject={renameProject} onDuplicateProject={duplicateProject} onImportProject={importProject} />,
    "CNC Machines": <CncMachines machines={machines} onChange={setMachines} />,
    Editor: <Editor key={activeProject?.id ?? "no-project"} project={activeProject} onUpdateProject={updateProject} onNewProject={createProject} />,
    Settings: <SettingsPage projectCount={projects.length} machineCount={machines.length} />,
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={setPage} />
      <main className="main-area">
        <CircuitBackground />
        <Topbar page={page} />
        <div className="page-container">{content[page] ?? content.Home}</div>
        <div className="statusbar">
          <span><i className="status-dot" /> LOCAL WORKSPACE</span>
          <span>{storageWarning || (projects.length + " projects · " + machines.length + " profiles")}</span>
        </div>
      </main>
    </div>
  );
}
