
import React from 'react';
import { Role } from '../types';

interface HeaderProps {
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  toggleSidebar: () => void;
  roleName: string;
}

const Header: React.FC<HeaderProps> = ({ activeRole, setActiveRole, toggleSidebar, roleName }) => {
  return (
    <header className="h-11 bg-white border-b border-slate-200 flex items-center justify-between px-3 z-10 shadow-sm">
      <div className="flex items-center space-x-3">
        <button 
          onClick={toggleSidebar}
          className="w-7 h-7 flex items-center justify-center hover:bg-slate-50 border border-slate-100 text-slate-500"
        >
          <i className="fas fa-bars text-[11px]"></i>
        </button>
        <div className="hidden sm:block">
          <p className="text-[9px] text-slate-400 font-black uppercase flex items-center tracking-widest">
            <span className="w-1.5 h-1.5 bg-emerald-500 mr-1.5"></span>
            SYS_GATEWAY: <span className="text-slate-900 ml-1">STABLE</span>
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3 h-full">
        <div className="hidden lg:flex items-center bg-slate-50 border border-slate-200 px-3 py-1 h-7">
          <i className="fas fa-search text-slate-300 text-[10px] mr-2"></i>
          <input 
            type="text" 
            placeholder="COMMAND [ALT+K]" 
            className="bg-transparent border-none focus:ring-0 text-[10px] font-bold w-36 placeholder:text-slate-300"
          />
        </div>

        <div className="flex items-center space-x-3 pl-3 border-l border-slate-200 h-6">
          <div className="text-right hidden sm:block leading-none">
            <p className="text-[10px] font-black text-slate-900 tracking-tighter uppercase">{roleName}</p>
            <select 
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as Role)}
              className="text-[8px] text-rose-600 bg-transparent border-none p-0 focus:ring-0 font-black uppercase tracking-widest cursor-pointer mt-0.5"
            >
              {Object.values(Role).map(r => (
                <option key={r} value={r}>{r.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div className="w-7 h-7 bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
             <img src={`https://picsum.photos/seed/${activeRole}/28/28`} alt="" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
