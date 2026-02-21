
import React from 'react';
import { ModuleConfig } from '../constants';

interface SidebarProps {
  activeModule: string;
  setActiveModule: (id: string) => void;
  allowedModules: ModuleConfig[];
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeModule, setActiveModule, allowedModules, isOpen }) => {
  if (!isOpen) return null;

  return (
    <aside className="w-56 bg-slate-950 text-slate-400 flex flex-col border-r border-slate-800 z-20">
      <div className="p-4 border-b border-slate-800 flex items-center space-x-2 bg-slate-900">
        <div className="w-7 h-7 bg-rose-600 flex items-center justify-center">
          <i className="fas fa-heart-pulse text-white text-xs"></i>
        </div>
        <div>
          <h1 className="text-[11px] font-black text-white leading-none tracking-widest">LIBERTY HEART</h1>
          <p className="text-[8px] text-rose-500 font-bold tracking-[0.2em] mt-1 uppercase">HOSPITAL OS</p>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 scrollbar-thin">
        {allowedModules.map((module) => (
          <button
            key={module.id}
            onClick={() => setActiveModule(module.id)}
            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-none transition-all duration-150 group ${
              activeModule === module.id 
                ? 'bg-rose-600 text-white shadow-lg' 
                : 'hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <i className={`fas ${module.icon} w-4 text-center text-[11px] ${activeModule === module.id ? 'text-white' : 'text-slate-500 group-hover:text-rose-400'}`}></i>
            <span className="font-bold text-[10px] uppercase tracking-wider">{module.name}</span>
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800 bg-slate-950 text-[9px] font-mono opacity-30 uppercase">
        <div className="flex justify-between items-center">
          <span>SYS_NODE_42</span>
          <span>v2.5.4</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
