import React from "react";
import {
  AlertTriangle,
  MapPin,
  Phone,
  Bell,
  FileText,
} from "lucide-react";

import "./RightSidebar.css";

const RightSidebar = () => {
  const menuItems = [
    { name: "Active Disasters", icon: AlertTriangle },
    { name: "Nearby Incidents", icon: MapPin },
    { name: "Emergency Contacts", icon: Phone },
    { name: "Recent Alerts", icon: Bell },
    { name: "Reports", icon: FileText },
  ];

  return (
    <aside className="right-sidebar">

      <p className="right-sidebar-title">Quick Access</p>

      <div className="right-sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className="right-sidebar-item"
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

    </aside>
  );
};

export default RightSidebar;