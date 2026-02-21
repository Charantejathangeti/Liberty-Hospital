
import React from 'react';
import { Role } from '../types.ts';

const PayrollModule: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Payroll & Attendance</h1>
          <p className="text-slate-500">Monthly salary calculation, attendance sync, and payslips.</p>
        </div>
        <div className="flex space-x-2">
           <button 
             onClick={() => alert("Initializing Biometric Sync... Connecting to ZKTeco Cloud Gateway.")}
             className="px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all"
           >
             Sync Biometrics
           </button>
           <button 
             onClick={() => alert("Processing Payroll for October 2023... Calculating TDS and PF contributions.")}
             className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl shadow-sm hover:bg-slate-50 transition-all"
           >
             Process October 2023
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
           <h3 className="font-bold text-slate-800 mb-6 flex items-center">
             <i className="fas fa-clock text-amber-500 mr-2"></i> Attendance Summary
           </h3>
           <div className="space-y-4">
              {[
                { label: 'Present Today', count: 245, color: 'bg-emerald-500' },
                { label: 'On Leave', count: 12, color: 'bg-indigo-500' },
                { label: 'Late In', count: 8, color: 'bg-amber-500' },
                { label: 'Absent', count: 4, color: 'bg-rose-500' },
              ].map(stat => (
                <div key={stat.label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 font-medium">{stat.label}</span>
                  <div className="flex items-center">
                    <span className="font-bold text-slate-800 mr-3">{stat.count}</span>
                    <div className="w-24 bg-slate-100 h-1.5 rounded-full">
                       <div className={`${stat.color} h-full rounded-full`} style={{ width: '60%' }}></div>
                    </div>
                  </div>
                </div>
              ))}
           </div>
        </div>

        <div className="bg-emerald-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
           <div className="relative z-10">
             <h3 className="font-bold mb-2">Upcoming Disbursement</h3>
             <p className="text-emerald-300 text-sm mb-8">Scheduled for 1st November, 2023</p>
             <div className="space-y-1 mb-8">
               <p className="text-xs uppercase font-bold text-emerald-400">Total Payroll Amount</p>
               <p className="text-4xl font-bold">₹42,85,400</p>
             </div>
             <button 
               onClick={() => alert("AUTHORIZATION_REQUIRED: Please enter your digital signature to approve ₹42.85L disbursement.")}
               className="w-full py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-400 transition-colors"
             >
               Review & Approve Payroll
             </button>
           </div>
           <div className="absolute top-0 right-0 p-8 opacity-10">
             <i className="fas fa-money-bill-wave text-[120px]"></i>
           </div>
        </div>
      </div>
    </div>
  );
};

export default PayrollModule;
