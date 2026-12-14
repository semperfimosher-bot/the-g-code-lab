import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import CircuitBackground from "./components/CircuitBackground";

import Home from "./pages/Home";
import Projects from "./pages/Projects";
import CncMachines from "./pages/CncMachines";
import Editor from "./pages/Editor";
import SettingsPage from "./pages/Settings";

const STORAGE_KEY = "g-code-lab-projects";

function loadProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [page, setPage] = useState("Home");
  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState(loadProjects);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  function createProject() {
    const name = window.prompt("Enter your project name:");

    if (!name?.trim()) return;

    const project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      type: "New CNC Project",
      updated: "Just now",
    };

    setProjects((current) => [project, ...current]);
    setPage("Editor");
  }

  function openProject(project) {
    if (project) {
      setPage("Editor");
    } else {
      setPage("Projects");
    }
  }

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(search.toLowerCase()),
  );

  const pageComponents = {
    Home: (
      <Home
        projects={filteredProjects}
        onOpenProject={openProject}
        onNewProject={createProject}
      />
    ),
    Projects: (
      <Projects
        projects={filteredProjects}
        onOpenProject={openProject}
        onNewProject={createProject}
      />
    ),
    "CNC Machines": <CncMachines />,
    Editor: <Editor />,
    Settings: <SettingsPage />,
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={setPage} />

      <main className="main-area">
        <CircuitBackground />

        {page !== "Settings" && (
          <Topbar
            search={search}
            onSearch={setSearch}
            onNewProject={createProject}
          />
        )}

        <div className="page-container">
          {pageComponents[page]}
        </div>
      </main>
    </div>
  );
}