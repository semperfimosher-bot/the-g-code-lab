import { Settings, Palette } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">APPLICATION</span>
          <h1>Settings</h1>
          <p>Manage your application preferences.</p>
        </div>
      </div>

      <div className="settings-card">
        <Palette size={23} />
        <div>
          <h3>Appearance</h3>
          <p>The G Code Lab dark chrome and blue theme is active.</p>
        </div>
        <span className="settings-status">Active</span>
      </div>

      <div className="settings-card">
        <Settings size={23} />
        <div>
          <h3>Application</h3>
          <p>The G Code Lab · Version 0.1.0</p>
        </div>
      </div>
    </div>
  );
}