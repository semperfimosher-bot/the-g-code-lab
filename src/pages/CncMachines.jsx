import { Cpu, Plus, Settings2 } from "lucide-react";

export default function CncMachines() {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">MACHINE CONFIGURATION</span>
          <h1>CNC Machines</h1>
          <p>Manage your machine profiles.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => alert("Machine profile creation is our next step.")}
        >
          <Plus size={18} />
          Add Machine
        </button>
      </div>

      <div className="empty-state">
        <Cpu size={38} />
        <h3>No machine profiles</h3>
        <p>Add a machine profile when you're ready to configure your setup.</p>
      </div>
    </div>
  );
}