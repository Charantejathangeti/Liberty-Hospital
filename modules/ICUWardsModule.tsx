
import React, { useState, useMemo } from 'react';
import { Role, Bed, Patient } from '../types.ts';
import { db } from '../services/dbService.ts';

const ICUWardsModule: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  const [activeWard, setActiveWard] = useState('ICU-A');
  const [beds, setBeds] = useState<Bed[]>(db.getBeds());
  const patients = useMemo(() => db.getPatients(), []);

  const filteredBeds = useMemo(() => {
    return beds.filter(b => b.ward_id === activeWard);
  }, [beds, activeWard]);

  const stats = useMemo(() => {
    const total = filteredBeds.length;
    const occupied = filteredBeds.filter(b => b.status === 'Occupied').length;
    return {
      total,
      occupied,
      available: total - occupied,
      occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0
    };
  }, [filteredBeds]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-end justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tighter">ICU & Ward Management</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest">Real-time Bed Occupancy & Critical Care Monitoring</p>
        </div>
        <div className="flex space-x-2">
          {['ICU-A', 'ICU-B', 'WARD-4A', 'WARD-4B', 'WARD-5A'].map(w => (
            <button 
              key={w} 
              onClick={() => setActiveWard(w)}
              className={`px-4 py-2 text-[9px] font-black uppercase tracking-widest border transition-all ${activeWard === w ? 'bg-slate-900 text-white border-black shadow-lg' : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'}`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Capacity</p>
          <p className="text-2xl font-black text-slate-900">{stats.total}</p>
        </div>
        <div className="bg-white p-6 border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Occupied</p>
          <p className="text-2xl font-black text-blue-600">{stats.occupied}</p>
        </div>
        <div className="bg-white p-6 border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Available</p>
          <p className="text-2xl font-black text-emerald-600">{stats.available}</p>
        </div>
        <div className="bg-white p-6 border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Occupancy Rate</p>
          <p className="text-2xl font-black text-rose-600">{stats.occupancyRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {filteredBeds.map(bed => (
          <div key={bed.bed_id} className={`p-6 border-2 transition-all group relative min-h-[180px] flex flex-col justify-between ${
            bed.status === 'Occupied' ? 'bg-blue-50 border-blue-200 shadow-lg' : 'bg-white border-slate-100 hover:border-blue-500'
          }`}>
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 border border-slate-100 flex items-center justify-center bg-white">
                <i className={`fas fa-bed ${bed.status === 'Occupied' ? 'text-blue-600' : 'text-slate-200'} text-lg`}></i>
              </div>
              <span className="text-[12px] font-black text-slate-900">{bed.bed_id}</span>
            </div>
            
            <div className="mt-4">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{bed.type}</p>
              {bed.patient_id ? (
                <div className="mt-1">
                  <p className="text-[11px] font-black text-slate-800 uppercase tracking-tight truncate">
                    {patients.find(p => p.patient_id === bed.patient_id)?.name}
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    <span className="text-[8px] font-black text-slate-400 uppercase">Monitoring Active</span>
                  </div>
                </div>
              ) : (
                <p className="text-[10px] font-black text-emerald-500 uppercase mt-1">AVAILABLE</p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-2 mt-2 flex justify-between items-center">
              <span className={`text-[8px] font-black uppercase ${bed.cleaning_status === 'Cleaned' ? 'text-emerald-500' : 'text-rose-500'}`}>
                {bed.cleaning_status}
              </span>
              <button 
                onClick={() => alert("Launching Bed Management Terminal for " + bed.bed_id)}
                className="text-[8px] font-black uppercase text-blue-600 hover:underline"
              >
                Details
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 p-8 text-white border-l-8 border-rose-600 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500 mb-2">Critical Care Alerts</h3>
            <p className="text-xl font-black tracking-tighter">No active critical alerts in {activeWard}</p>
          </div>
          <button 
                onClick={() => alert("Fetching latest telemetry data from bedside monitors...")}
                className="px-6 py-3 bg-white text-slate-900 font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 shadow-lg"
              >
                Refresh Monitoring
              </button>
        </div>
        <i className="fas fa-heartbeat absolute bottom-[-40px] right-[-20px] text-white/5 text-[180px]"></i>
      </div>
    </div>
  );
};

export default ICUWardsModule;
