
import React, { useMemo } from 'react';
import { MODULES } from '../constants';
import { db } from '../services/dbService';

const SuperAdminModule: React.FC = () => {
  const auditLogs = useMemo(() => db.getAuditLogs(), []);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">System Administration</h1>
        <p className="text-slate-500">Configure global modules, role permissions, and view audit logs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
            <i className="fas fa-toggle-on text-emerald-500 mr-3"></i> Module Management
          </h3>
          <div className="space-y-3">
            {MODULES.map(module => (
              <div key={module.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-all">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-500 shadow-sm border border-slate-100">
                    <i className={`fas ${module.icon}`}></i>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{module.name}</p>
                    <p className="text-xs text-slate-400">ID: {module.id}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                    <input 
                      type="checkbox" 
                      defaultChecked 
                      name="toggle" 
                      id={module.id} 
                      onChange={(e) => alert(`Module ${module.name} ${e.target.checked ? 'ENABLED' : 'DISABLED'} globally.`)}
                      className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer right-4 checked:right-0 checked:border-emerald-400"
                    />
                    <label htmlFor={module.id} className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer"></label>
                  </div>
                  <span className="text-xs font-bold text-emerald-500">Active</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
            <h3 className="text-xl font-bold mb-6 flex items-center">
              <i className="fas fa-history text-amber-500 mr-3"></i> System Audit Trail
            </h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 scrollbar-thin">
              {auditLogs.map(log => (
                <div key={log.log_id} className="p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-rose-400">{log.action}</span>
                    <span className="text-[10px] text-slate-500 uppercase">{new Date(log.timestamp).toLocaleTimeString()} • {new Date(log.timestamp).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-slate-300">{log.details}</p>
                  <div className="mt-2 text-[10px] font-mono text-slate-500">
                    User: {log.user_id} ({log.user_role}) | Module: {log.module}
                    {log.ip_address && ` | IP: ${log.ip_address}`}
                  </div>
                </div>
              ))}
              {auditLogs.length === 0 && (
                <p className="text-center text-slate-500 py-8 text-sm italic">No system logs recorded yet.</p>
              )}
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
             <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
              <i className="fas fa-database text-rose-500 mr-3"></i> Firebase Health
            </h3>
            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
                 <p className="text-xs text-emerald-600 font-bold uppercase mb-1">Firestore Ops</p>
                 <p className="text-2xl font-bold text-emerald-700">Healthy</p>
               </div>
               <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-center">
                 <p className="text-xs text-blue-600 font-bold uppercase mb-1">Auth Latency</p>
                 <p className="text-2xl font-bold text-blue-700">42ms</p>
               </div>
            </div>
            <button 
              onClick={() => alert("Generating System-Wide Database Snapshot... JSON export will start in 5 seconds.")}
              className="w-full mt-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors"
            >
              Export Complete Database JSON
            </button>
          </div>
        </div>
      </div>
      <style>{`
        .toggle-checkbox:checked {
          right: 0;
          border-color: #10b981;
        }
        .toggle-checkbox:checked + .toggle-label {
          background-color: #10b981;
        }
        .toggle-label {
            background-color: #cbd5e1;
        }
      `}</style>
    </div>
  );
};

export default SuperAdminModule;
