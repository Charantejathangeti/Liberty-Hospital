
import React, { useState } from 'react';
import { Role, StaffProfile } from '../types.ts';
import { db } from '../services/dbService.ts';

const StaffManagement: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  const [staff, setStaff] = useState<StaffProfile[]>(db.getStaff());

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Human Resources</h1>
          <p className="text-slate-500">Employee directory, role assignments, and department oversight.</p>
        </div>
        <button 
          onClick={() => alert("Launching Employee Onboarding Terminal...")}
          className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 transition-all flex items-center"
        >
          <i className="fas fa-user-plus mr-2"></i> Add Employee
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Employee</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Contract</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staff.map(s => (
              <tr key={s.staff_id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-500 mr-3">
                      {s.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{s.name}</p>
                      <p className="text-xs text-slate-400">{s.staff_id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 font-medium">{s.department}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded uppercase">{s.role.replace('_', ' ')}</span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">{s.contract_type}</td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => alert("Opening Staff Profile Management for " + s.name)}
                    className="p-2 text-slate-400 hover:text-slate-900"
                  >
                    <i className="fas fa-ellipsis-v"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StaffManagement;
