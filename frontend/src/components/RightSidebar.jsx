import React from "react";
import {
  AlertTriangle,
  MapPin,
  Phone,
  Bell,
  FileText,
} from "lucide-react";

const RightSidebar = () => {
  const menuItems = [
    { name: "Active Disasters", icon: AlertTriangle },
    { name: "Nearby Incidents", icon: MapPin },
    { name: "Emergency Contacts", icon: Phone },
    { name: "Recent Alerts", icon: Bell },
    { name: "Reports", icon: FileText },
  ];

  return (
    <aside className="fixed top-0 right-0 z-[900] h-screen w-[200px] overflow-y-auto box-border border-l-[5px] border-[var(--border-color,#c690f9)] bg-[var(--sidebar-bg,#130239)] px-5 py-[25px]">
      <p className="mb-[15px] text-[13px] font-semibold uppercase tracking-[0.5px] text-[var(--text-secondary,#37ff00)]">
        Quick Access
      </p>

      <div className="flex flex-col gap-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-none bg-transparent px-3 py-[11px] text-left font-inherit text-sm font-medium text-[var(--text-color,#c690f9)] transition-all duration-200 ease-in-out hover:bg-[#fef2f2] hover:text-[#dc2626]"
            >
              <Icon size={20} className="shrink-0" />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default RightSidebar;