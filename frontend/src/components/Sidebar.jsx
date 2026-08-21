import React from "react";
import {
  LayoutDashboard,
  Map,
  AlertTriangle,
  Bell,
  Users,
  Package,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";

import "./Sidebar.css";

const Sidebar = () => {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Live Map", icon: Map },
    { name: "Incidents", icon: AlertTriangle },
    { name: "Emergency Alerts", icon: Bell },
    { name: "Rescue Teams", icon: Users },
    { name: "Resources", icon: Package },
    { name: "Reports", icon: FileText },
  ];

  return (
    <aside className="sidebar">

      <p className="sidebar-title">Main Menu</p>

      <div className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button key={item.name} className="sidebar-item">
              <Icon size={20} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      <div className="sidebar-section">
        <p className="sidebar-title">System</p>

        <div className="sidebar-menu">
          <button className="sidebar-item">
            <Settings size={20} />
            <span>Settings</span>
          </button>

          <button className="sidebar-item">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

    </aside>
  );
};

export default Sidebar;