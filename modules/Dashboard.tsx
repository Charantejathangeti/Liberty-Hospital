
import React, { useState, useEffect } from 'react';
import { Role } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', admissions: 40, discharge: 24, revenue: 2400 },
  { name: 'Tue', admissions: 30, discharge: 13, revenue: 2210 },
  { name: 'Wed', admissions: 20, discharge: 98, revenue: 2290 },
  { name: 'Thu', admissions: 27, discharge: 39, revenue: 2000 },
  { name: 'Fri', admissions: 18, discharge: 48, revenue: 2181 },
  { name: 'Sat', admissions: 23, discharge: 38, revenue: 2500 },
  { name: 'Sun', admissions: 34, discharge: 43, revenue: 2100 },
];

const StatCard = ({ title, value, icon, trend, color }: any) => (
  <div className="bg-white p-4 border border-slate-200 rounded-none shadow-sm">
    <div className="flex items-center justify-between mb-2">
      <div className={`w-8 h-8 ${color} rounded-none flex items-center justify-center text-white text-xs shadow-inner`}>
        <i className={`fas ${icon}`}></i>
      </div>
      <span className={`text-[10px] font-black tracking-widest ${trend.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
        {trend}
      </span>
    </div>
    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{title}</h3>
    <p className="text-xl font-black text-slate-800 tracking-tight mt-0.5">{value}</p>
  </div>
);

const Dashboard: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  // Use a state to control chart rendering to ensure the container is ready
  const [isMounted, setIsMounted] = useState(false);
  
  useEffect(() => {
    // A small delay ensures the layout engine has calculated the parent container's size
    const timer = setTimeout(() => setIsMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-lg font-black text-slate-900 uppercase tracking-tighter">System Health Dashboard</h1>
          <p className="text-xs text-slate-400 font-medium">Real-time clinical throughput & revenue metrics</p>
        </div>
        <div className="flex space-x-2">
            <button 
              onClick={() => alert("Generating CSV Export... System will download shortly.")}
              className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
            >
              Download CSV
            </button>
            <button 
              onClick={() => { setIsMounted(false); setTimeout(() => setIsMounted(true), 500); }}
              className="px-3 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all"
            >
              Live Refresh
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active IPD" value="1,284" icon="fa-hospital-user" trend="+12.5%" color="bg-blue-600" />
        <StatCard title="Avg ALOS" value="4.2d" icon="fa-bed" trend="-5.1%" color="bg-indigo-600" />
        <StatCard title="ICU Occupancy" value="84%" icon="fa-procedures" trend="+2.4%" color="bg-rose-600" />
        <StatCard title="Net Rev (MTD)" value="₹42.8M" icon="fa-wallet" trend="+18.9%" color="bg-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Added min-w-0 to handle grid sizing and ensure charts can calculate dimensions */}
        <div className="lg:col-span-2 bg-white p-5 border border-slate-200 shadow-sm flex flex-col min-w-0">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Patient Flux Distribution</h3>
            <div className="flex space-x-4">
              <span className="flex items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                <span className="w-2 h-2 bg-blue-500 mr-2"></span> Admissions
              </span>
              <span className="flex items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                <span className="w-2 h-2 bg-rose-500 mr-2"></span> Discharge
              </span>
            </div>
          </div>
          
          {/* Explicitly defined container with minWidth 0 and a fixed height to prevent -1 width calculation */}
          <div className="w-full h-[300px] relative" style={{ minHeight: '300px', minWidth: '0' }}>
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAdmissions" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} 
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '0px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 800}}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="admissions" 
                    stroke="#2563eb" 
                    strokeWidth={2} 
                    fillOpacity={1} 
                    fill="url(#colorAdmissions)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="discharge" 
                    stroke="#f43f5e" 
                    strokeWidth={2} 
                    fill="transparent" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-slate-50 animate-pulse flex items-center justify-center">
                <p className="text-[10px] font-black uppercase text-slate-300">Initializing Chart Core...</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-5 border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-6">Staff Availability Matrix</h3>
          <div className="flex-1 space-y-5">
            {[
              { role: 'Doctors (On Call)', count: 42, color: 'bg-blue-600', total: 50 },
              { role: 'Nursing Units', count: 128, color: 'bg-rose-600', total: 150 },
              { role: 'Clinical Lab', count: 85, color: 'bg-emerald-600', total: 100 },
              { role: 'Pharmacy Dept', count: 18, color: 'bg-amber-600', total: 25 },
            ].map((item) => (
              <div key={item.role}>
                <div className="flex justify-between text-[10px] mb-1.5">
                  <span className="font-black text-slate-600 uppercase tracking-widest">{item.role}</span>
                  <span className="font-bold text-slate-900">{Math.round((item.count/item.total)*100)}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-none overflow-hidden">
                  <div 
                    className={`${item.color} h-full transition-all duration-1000`} 
                    style={{ width: `${(item.count / item.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={() => alert("Redirecting to HRMS Duty Roster Management...")}
            className="mt-6 w-full py-2.5 bg-slate-950 text-white font-black text-[10px] uppercase tracking-[0.3em] hover:bg-slate-800 transition-all border border-black shadow-lg"
          >
            Manage Duty Protocols
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
