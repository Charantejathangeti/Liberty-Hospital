
import React, { useState } from 'react';
import { Role, LeaveRequest } from '../types';

const LeaveModule: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  const [requests, setRequests] = useState<LeaveRequest[]>([
    {
      leave_id: 'L-001',
      staff_id: 'S-5002',
      leave_type: 'Sick',
      start_date: '2023-10-25',
      end_date: '2023-10-26',
      reason: 'Fever and viral infection',
      approval_status: 'Pending'
    },
    {
      leave_id: 'L-002',
      staff_id: 'S-5003',
      leave_type: 'Vacation',
      start_date: '2023-11-01',
      end_date: '2023-11-05',
      reason: 'Family trip',
      approval_status: 'Approved'
    }
  ]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Leave Management</h1>
          <p className="text-slate-500">Track employee absences and approval workflows.</p>
        </div>
        <button 
          onClick={() => alert("Launching Leave Requisition Terminal...")}
          className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center"
        >
          <i className="fas fa-plus mr-2"></i> Request Leave
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center text-xl">
             <i className="fas fa-hourglass-half"></i>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">03</p>
            <p className="text-xs text-slate-500 font-bold uppercase">Pending Approval</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center text-xl">
             <i className="fas fa-check-circle"></i>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">18</p>
            <p className="text-xs text-slate-500 font-bold uppercase">Approved this Month</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center text-xl">
             <i className="fas fa-times-circle"></i>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">02</p>
            <p className="text-xs text-slate-500 font-bold uppercase">Rejected</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center text-xl">
             <i className="fas fa-calendar-alt"></i>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">12</p>
            <p className="text-xs text-slate-500 font-bold uppercase">On Leave Today</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Leave Type</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Reason</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map(req => (
                <tr key={req.leave_id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800">Staff #{req.staff_id}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-bold">{req.leave_type}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {req.start_date} to {req.end_date}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 italic">
                    "{req.reason}"
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${req.approval_status === 'Approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                      {req.approval_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {req.approval_status === 'Pending' && (activeRole === Role.ADMIN || activeRole === Role.SUPER_ADMIN) && (
                      <div className="flex justify-end space-x-2">
                        <button 
                          onClick={() => {
                            if(confirm("AUTHORIZE_LEAVE: Approve leave for Staff #" + req.staff_id + "?")) {
                              setRequests(requests.map(r => r.leave_id === req.leave_id ? {...r, approval_status: 'Approved'} : r));
                            }
                          }}
                          className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                        >
                          <i className="fas fa-check"></i>
                        </button>
                        <button 
                          onClick={() => {
                            if(confirm("REJECT_LEAVE: Reject leave for Staff #" + req.staff_id + "?")) {
                              setRequests(requests.map(r => r.leave_id === req.leave_id ? {...r, approval_status: 'Rejected'} : r));
                            }
                          }}
                          className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeaveModule;
