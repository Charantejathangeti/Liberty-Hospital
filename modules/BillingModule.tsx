
import React, { useState } from 'react';
import { Role } from '../types';

const BillingModule: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div>
          <h1 className="text-sm font-black text-slate-900 uppercase tracking-widest">Finance & Claims Console</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Revenue Cycle Engine v2.5</p>
        </div>
        <button 
          onClick={() => setShowInvoiceForm(true)}
          className="px-4 py-1.5 bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest rounded-none shadow-sm hover:bg-emerald-700"
        >
          + NEW BILLING CYCLE
        </button>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8 bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Unsettled Case Ledger</h3>
            <div className="flex space-x-1">
               <button 
                 onClick={() => alert("Exporting Financial Ledger to CSV...")}
                 className="px-2 py-1 bg-white border border-slate-200 text-[8px] font-black uppercase tracking-widest text-slate-400"
               >
                 Export CSV
               </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-400 text-[9px] font-black uppercase tracking-widest border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">Account Reference</th>
                  <th className="px-4 py-3">Gross</th>
                  <th className="px-4 py-3">Tax (18%)</th>
                  <th className="px-4 py-3">Claim Adj</th>
                  <th className="px-4 py-3">Net Payable</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Ops</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[10px] font-bold text-slate-700">
                {[
                  { id: 'INV-8001', name: 'ANUSHA R', gross: '12,450', tax: '2,241', adj: '-0', net: '14,691', status: 'Pending' },
                  { id: 'INV-8002', name: 'MOHAN RAO', gross: '4,200', tax: '756', adj: '-4,000', net: '956', status: 'Settled' },
                  { id: 'INV-8003', name: 'CHIRANJEEVI G', gross: '28,900', tax: '5,202', adj: '-20,000', net: '14,102', status: 'In Review' },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50 border-l-2 border-l-transparent hover:border-l-emerald-500 transition-all">
                    <td className="px-4 py-2">
                       <div className="font-mono text-slate-400 text-[9px]">{row.id}</div>
                       <div className="uppercase tracking-tight">{row.name}</div>
                    </td>
                    <td className="px-4 py-2 text-slate-900">₹{row.gross}</td>
                    <td className="px-4 py-2 text-slate-400">₹{row.tax}</td>
                    <td className="px-4 py-2 text-rose-500">₹{row.adj}</td>
                    <td className="px-4 py-2 text-slate-950 font-black">₹{row.net}</td>
                    <td className="px-4 py-2">
                      <span className={`px-1.5 py-0.5 text-[7px] border font-black uppercase tracking-widest ${row.status === 'Settled' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right">
                       <button className="text-slate-300 hover:text-slate-900"><i className="fas fa-ellipsis-h"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
           <div className="bg-slate-950 p-5 border-b-4 border-emerald-500 text-white shadow-lg">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-emerald-400">Revenue Distribution</h3>
                  <p className="text-xl font-black tracking-tighter mt-1">₹1.42 Cr</p>
                </div>
                <div className="w-8 h-8 bg-emerald-500/20 text-emerald-500 flex items-center justify-center border border-emerald-500/50">
                  <i className="fas fa-chart-pie text-sm"></i>
                </div>
              </div>
              <div className="space-y-2">
                 {[
                   { label: 'Insurance Portfolio', val: '₹84.2L', pct: '62%' },
                   { label: 'Direct Patient Credit', val: '₹22.4L', pct: '18%' },
                   { label: 'Corporate Billing', val: '₹35.8L', pct: '20%' },
                 ].map(item => (
                   <div key={item.label} className="flex flex-col">
                      <div className="flex justify-between text-[9px] font-black uppercase mb-1">
                        <span className="text-slate-500">{item.label}</span>
                        <span className="text-white">{item.val}</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1">
                        <div className="bg-emerald-500 h-full" style={{ width: item.pct }}></div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-white p-4 border border-slate-200 shadow-sm">
             <h3 className="text-[9px] font-black text-slate-800 uppercase tracking-widest mb-3">TPA Claim Status Lookup</h3>
             <div className="space-y-1">
                {['STAR_HEALTH_IND', 'HDFC_ERGO_CORP', 'UNITED_INDIA_GOVT'].map(ins => (
                  <button key={ins} className="w-full text-left px-3 py-1.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all flex justify-between items-center group">
                    <span>{ins}</span>
                    <span className="text-[8px] text-slate-400">42 ACTIVE</span>
                  </button>
                ))}
             </div>
           </div>
        </div>
      </div>

      {showInvoiceForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white w-full max-w-2xl border border-slate-400 shadow-2xl animate-scaleIn">
             <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
               <h3 className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Master Billing Terminal</h3>
               <button onClick={() => setShowInvoiceForm(false)} className="w-7 h-7 flex items-center justify-center bg-white border border-slate-200"><i className="fas fa-times"></i></button>
             </div>
             <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                   <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-400 uppercase">Case ID Link</label>
                      <input className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 font-bold text-[10px]" defaultValue="P-1001" />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-400 uppercase">Billing Dept</label>
                      <select className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 font-bold text-[10px]">
                        <option>Cardiology OPD</option><option>IPD Surgery</option><option>Diagnostic Lab</option>
                      </select>
                   </div>
                </div>
                <div className="border border-slate-100 p-3 bg-slate-50 space-y-2">
                   <div className="flex justify-between items-center text-[8px] font-black text-slate-400 uppercase border-b pb-1">
                      <span>Service Index</span>
                      <span>Unit Amount</span>
                   </div>
                   <div className="flex justify-between items-center text-[10px] font-bold text-slate-800">
                      <span>CONSULTATION FEE (S-5002)</span>
                      <span>₹1,500.00</span>
                   </div>
                   <div className="flex justify-between items-center text-[10px] font-bold text-slate-800">
                      <span>ECG / SCREENING PROTOCOL</span>
                      <span>₹3,500.00</span>
                   </div>
                   <div className="flex justify-between items-center text-[10px] font-bold text-slate-800">
                      <span>DISCOUNT (PROMO_NOV)</span>
                      <span className="text-rose-600">-₹500.00</span>
                   </div>
                </div>
                <div className="space-y-1 pt-3 border-t-2 border-slate-900">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                      <span>Subtotal (Net)</span>
                      <span className="text-slate-900">₹4,500.00</span>
                   </div>
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                      <span>Taxation (GST 18%)</span>
                      <span className="text-slate-900">₹810.00</span>
                   </div>
                   <div className="flex justify-between text-base font-black uppercase text-rose-600 pt-2">
                      <span>Payable Amount</span>
                      <span>₹5,310.00</span>
                   </div>
                </div>
             </div>
             <div className="p-3 bg-slate-50 flex justify-end space-x-2 border-t border-slate-100">
                <button onClick={() => setShowInvoiceForm(false)} className="px-5 py-2 bg-white border border-slate-200 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50">Abort</button>
                <button 
                  onClick={() => { setShowInvoiceForm(false); alert("Billing Cycle Authorized. Invoice transmitted to TPA/Patient."); }}
                  className="px-8 py-2 bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest shadow-xl hover:bg-emerald-700"
                >
                  Authorize Dispatch
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingModule;
