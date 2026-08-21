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
    <aside className="fixed top-0 left-0 z-[100] h-screen w-[200px] border-r-[5px] border-[#c690f9] bg-[#130239] p-6 px-4">
      
      {/* Main Menu Title */}
      <p className="mb-3 ml-3 text-left text-[12px] font-semibold uppercase text-[#37ff00]">
        Main Menu
      </p>

      {/* Main Menu Items */}
      <div className="flex flex-col gap-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg bg-transparent px-3.5 py-3 text-left text-[15px] text-[#c690f9] transition-colors hover:bg-[#fef2f2] hover:text-[#dc2626]"
            >
              <Icon size={20} className="shrink-0" />
              <span className="truncate">{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* System Section */}
      <div className="mt-[30px]">
        <p className="mb-3 ml-3 text-left text-[12px] font-semibold uppercase text-[#37ff00]">
          System
        </p>

        <div className="flex flex-col gap-1.5">
          <button className="flex w-full cursor-pointer items-center gap-3 rounded-lg bg-transparent px-3.5 py-3 text-left text-[15px] text-[#c690f9] transition-colors hover:bg-[#fef2f2] hover:text-[#dc2626]">
            <Settings size={20} className="shrink-0" />
            <span className="truncate">Settings</span>
          </button>

          <button className="flex w-full cursor-pointer items-center gap-3 rounded-lg bg-transparent px-3.5 py-3 text-left text-[15px] text-[#c690f9] transition-colors hover:bg-[#fef2f2] hover:text-[#dc2626]">
            <LogOut size={20} className="shrink-0" />
            <span className="truncate">Logout</span>
          </button>
        </div>
      </div>

    </aside>
  );
};

export default Sidebar;