
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Role, Patient, NursingLog, Bed, PatientAssignment, MedicationAdministered, IvFluidRecord, WoundCareRecord } from '../types.ts';
import { db } from '../services/dbService.ts';

const NursePortal: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  // Tab State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'wards' | 'logs' | 'assignments'>('dashboard');
  
  // Selection State
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  
  // Modals
  const [showLogForm, setShowLogForm] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [showBedForm, setShowBedForm] = useState(false);

  // Database States
  const [beds, setBeds] = useState<Bed[]>(db.getBeds());
  const [assignments, setAssignments] = useState<PatientAssignment[]>(db.getAssignments());
  const patients = useMemo(() => db.getPatients(), []);

  // Form States (Log)
  const [vitals, setVitals] = useState({ bp: '', hr: '', temp: '', spo2: '', rr: '', pain: '' });
  const [meds, setMeds] = useState<{ drug_name: string; dosage: string; time: string }[]>([]);
  const [fluids, setFluids] = useState<IvFluidRecord[]>([]);
  const [wounds, setWounds] = useState<WoundCareRecord[]>([]);
  const [logNotes, setLogNotes] = useState('');

  // ASSIGNMENT WORKFLOW
  const handleAssignPatient = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const patientId = fd.get('patient_id') as string;
    const bedId = fd.get('bed_id') as string;
    
    const newAss: PatientAssignment = {
      assignment_id: `AS-${Date.now()}`,
      patient_id: patientId,
      ward_id: 'W-4A',
      bed_id: bedId,
      nurse_id: 'S-5003',
      assignment_date: new Date().toISOString(),
      shift: fd.get('shift') as any,
      status: 'Active'
    };

    db.addAssignment(newAss);
    db.updateBed(bedId, { status: 'Occupied', patient_id: patientId, nurse_id: 'S-5003' });
    
    setAssignments(db.getAssignments());
    setBeds(db.getBeds());
    setShowAssignForm(false);
  };

  // LOGGING WORKFLOW
  const handleSaveLog = () => {
    if (!selectedPatient) return;
    const newLog: NursingLog = {
      log_id: `LOG-${Date.now()}`,
      patient_id: selectedPatient.patient_id,
      nurse_id: 'S-5003',
      log_date: new Date().toISOString(),
      vitals: {
        blood_pressure: vitals.bp,
        heart_rate: parseInt(vitals.hr),
        temperature: parseFloat(vitals.temp),
        spo2: parseInt(vitals.spo2),
        respiration_rate: parseInt(vitals.rr),
        pain_scale: parseInt(vitals.pain) || null
      },
      medication_administered: meds,
      iv_fluids: fluids,
      wound_care: wounds,
      notes: logNotes,
      attachments: []
    };
    db.addNursingLog(newLog);
    setShowLogForm(false);
    alert("Nursing Log committed to Clinical Record.");
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* Nurse Station Header */}
      <div className="flex items-end justify-between border-b border-slate-200 pb-4 bg-white/50 backdrop-blur-sm sticky top-0 z-20 pt-2 px-2">
        <div>
          <div className="flex items-center space-x-3 mb-1">
             <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Station: WARD-4A • ICU-LINK ACTIVE</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Clinical Workspace: Sowjanya (SN)</h1>
        </div>
        <div className="flex space-x-1">
          {['dashboard', 'wards', 'logs', 'assignments'].map(t => (
            <button key={t} onClick={() => setActiveTab(t as any)} className={`px-4 py-2 text-[9px] font-black uppercase tracking-widest border transition-all ${activeTab === t ? 'bg-slate-900 text-white border-black shadow-lg' : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'}`}>{t}</button>
          ))}
        </div>
      </div>

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div className="bg-slate-900 p-8 text-white border-l-8 border-blue-600 shadow-2xl relative overflow-hidden">
               <div className="relative z-10 flex justify-between items-start">
                 <div>
                   <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mb-2">Morning Shift Protocol</h3>
                   <p className="text-3xl font-black tracking-tighter">04 Priority Handover Tasks</p>
                   <div className="mt-4 flex space-x-3">
                      <div className="bg-white/10 px-3 py-1.5 border border-white/5"><p className="text-[8px] font-black text-slate-400 uppercase">Occupancy</p><p className="text-sm font-black">12/16 Beds</p></div>
                      <div className="bg-white/10 px-3 py-1.5 border border-white/5"><p className="text-[8px] font-black text-slate-400 uppercase">STAT Orders</p><p className="text-sm font-black text-rose-400">02 Ready</p></div>
                   </div>
                 </div>
                 <button onClick={() => window.print()} className="px-5 py-2 bg-blue-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 shadow-lg flex items-center"><i className="fas fa-print mr-2"></i> Station Handover</button>
               </div>
               <i className="fas fa-microscope absolute bottom-[-40px] right-[-20px] text-white/5 text-[180px]"></i>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm">
               <div className="p-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Active Ward Alerts</h3>
                  <span className="text-[9px] font-black text-blue-500 uppercase flex items-center animate-pulse"><span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></span> Sync Active</span>
               </div>
               <div className="divide-y divide-slate-100">
                  <div className="p-4 flex items-center justify-between group hover:bg-slate-50 transition-all">
                    <div className="flex items-center space-x-4">
                       <div className="w-1 h-8 bg-rose-500"></div>
                       <div><p className="text-[11px] font-black text-slate-800 uppercase tracking-tight">Cleaning Pending: Bed B-03</p><p className="text-[9px] font-bold text-slate-400">Isolation Flag Detected • Request Housekeeping STAT</p></div>
                    </div>
                    <button 
                      onClick={() => alert("Housekeeping notified for Bed B-03. Priority: STAT.")}
                      className="px-3 py-1 bg-white border border-slate-200 text-[9px] font-black uppercase text-slate-400 hover:text-blue-600"
                    >
                      Notify Housekeeping
                    </button>
                  </div>
               </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-4 space-y-6">
             <div className="bg-white p-5 border border-slate-200">
                <h3 className="text-[10px] font-black uppercase text-slate-900 tracking-widest mb-6">Quick Actions Control</h3>
                <div className="grid grid-cols-1 gap-2">
                   <button onClick={() => setShowAssignForm(true)} className="w-full text-left p-4 border border-slate-100 hover:bg-blue-50 hover:border-blue-200 transition-all flex items-center group">
                      <div className="w-8 h-8 bg-blue-50 flex items-center justify-center text-blue-600 mr-4 group-hover:scale-110 transition-transform"><i className="fas fa-plus"></i></div>
                      <span className="text-[10px] font-black uppercase text-slate-600">Assign New Patient to Ward</span>
                   </button>
                   <button onClick={() => setActiveTab('logs')} className="w-full text-left p-4 border border-slate-100 hover:bg-emerald-50 hover:border-emerald-200 transition-all flex items-center group">
                      <div className="w-8 h-8 bg-emerald-50 flex items-center justify-center text-emerald-600 mr-4 group-hover:scale-110 transition-transform"><i className="fas fa-clipboard-check"></i></div>
                      <span className="text-[10px] font-black uppercase text-slate-600">Bulk Vitals Intake Mode</span>
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'wards' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-200 p-2 flex items-center justify-between px-6 py-4 shadow-sm">
             <div><h2 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Ward 4A Command Grid</h2><p className="text-[9px] font-bold text-slate-400 uppercase mt-1">Real-time occupancy & status monitoring</p></div>
             <div className="flex space-x-6">
                <div className="flex items-center"><span className="w-3 h-3 bg-blue-600 mr-2"></span><span className="text-[9px] font-black text-slate-400 uppercase">Occupied</span></div>
                <div className="flex items-center"><span className="w-3 h-3 bg-white border border-slate-200 mr-2"></span><span className="text-[9px] font-black text-slate-400 uppercase">Available</span></div>
                <div className="flex items-center"><span className="w-3 h-3 bg-rose-500 mr-2 animate-pulse"></span><span className="text-[9px] font-black text-slate-400 uppercase">Urgent Clean</span></div>
             </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {beds.map(bed => (
              <div key={bed.bed_id} onClick={() => { setSelectedBed(bed); setShowBedForm(true); }} className={`p-6 border-2 transition-all cursor-pointer group relative min-h-[160px] flex flex-col justify-between ${
                bed.status === 'Occupied' ? 'bg-blue-50 border-blue-200 shadow-lg' : 'bg-white border-slate-100 hover:border-blue-500'
              }`}>
                {bed.isolation_flag && (
                  <div className="absolute top-0 left-0 bg-rose-600 text-white text-[8px] font-black uppercase px-2 py-1 flex items-center">
                    <i className="fas fa-biohazard mr-1"></i> ISO
                  </div>
                )}
                <div className="flex justify-between items-start">
                   <div className="w-10 h-10 border border-slate-100 flex items-center justify-center bg-white"><i className={`fas fa-bed ${bed.status === 'Occupied' ? 'text-blue-600' : 'text-slate-200'} text-lg`}></i></div>
                   <span className="text-[12px] font-black text-slate-900">{bed.bed_id}</span>
                </div>
                <div className="mt-4">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{bed.type}</p>
                   {bed.patient_id ? (
                     <div className="mt-1 animate-slideDown"><p className="text-[11px] font-black text-slate-800 uppercase tracking-tight truncate">Patient: {patients.find(p=>p.patient_id===bed.patient_id)?.name}</p></div>
                   ) : (
                     <p className="text-[10px] font-black text-emerald-500 uppercase mt-1">AVAILABLE</p>
                   )}
                </div>
                <div className="border-t border-slate-100 pt-2 mt-2 flex justify-between items-center">
                   <span className={`text-[8px] font-black uppercase ${bed.cleaning_status === 'Cleaned' ? 'text-emerald-500' : 'text-rose-500'}`}>{bed.cleaning_status}</span>
                   <i className="fas fa-chevron-right text-slate-200 text-[8px]"></i>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="grid grid-cols-12 gap-6 animate-fadeIn">
          <div className="col-span-12 lg:col-span-4 space-y-4">
             <div className="bg-white border border-slate-200 p-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-800 mb-4">Patient Roster</h3>
                <div className="space-y-2 max-h-[500px] overflow-y-auto scrollbar-thin">
                   {patients.filter(p => p.status === 'In-Patient').map(p => (
                     <div key={p.patient_id} onClick={() => setSelectedPatient(p)} className={`p-4 border cursor-pointer transition-all flex items-center space-x-4 ${selectedPatient?.patient_id === p.patient_id ? 'bg-slate-900 border-black text-white' : 'bg-slate-50 border-slate-100 hover:border-blue-500'}`}>
                        <div className="w-10 h-10 border border-slate-200 overflow-hidden"><img src={p.photo_url} className="w-full h-full object-cover" /></div>
                        <div><p className="text-[10px] font-black uppercase tracking-tight">{p.name}</p><p className={`text-[8px] font-bold uppercase ${selectedPatient?.patient_id === p.patient_id ? 'text-blue-400' : 'text-slate-400'}`}>Bed: {beds.find(b=>b.patient_id===p.patient_id)?.bed_id || 'N/A'}</p></div>
                     </div>
                   ))}
                </div>
             </div>
          </div>

          <div className="col-span-12 lg:col-span-8 space-y-6">
             {selectedPatient ? (
               <div className="bg-white border border-slate-900 shadow-2xl animate-scaleIn overflow-hidden">
                  <div className="p-4 bg-slate-950 text-white flex justify-between items-center">
                     <div>
                       <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">Clinical Ledger: {selectedPatient.name}</h3>
                       <p className="text-[8px] font-black text-blue-400 uppercase mt-1 tracking-widest">Master ID: {selectedPatient.patient_id} • Ward Protocol Active</p>
                     </div>
                     <button onClick={() => setShowLogForm(true)} className="px-5 py-2 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest shadow-xl border border-blue-500 hover:bg-blue-700 transition-all">+ COMMIT CLINICAL ENTRY</button>
                  </div>
                  <div className="p-0">
                     <table className="w-full text-left">
                        <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase border-b border-slate-100">
                          <tr><th className="px-6 py-4">Timestamp</th><th className="px-4 py-4">Vitals Summary</th><th className="px-4 py-4">Med/IV</th><th className="px-4 py-4">Notes</th><th className="px-4 py-4 text-right">SN Sign</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                           {db.getNursingLogs(selectedPatient.patient_id).map(log => (
                             <tr key={log.log_id} className="text-[10px] font-bold text-slate-700 hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 text-slate-400 font-mono">{new Date(log.log_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                                <td className="px-4 py-4">
                                   <div className="flex space-x-2">
                                      <span className="text-slate-900">{log.vitals.blood_pressure}</span>
                                      <span className="text-blue-600">{log.vitals.heart_rate}bpm</span>
                                      <span className="text-emerald-600">{log.vitals.spo2}%</span>
                                   </div>
                                </td>
                                <td className="px-4 py-4"><span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[8px] uppercase">{log.medication_administered.length + log.iv_fluids.length} ADMIN</span></td>
                                <td className="px-4 py-4 italic text-slate-400 truncate max-w-[150px]">{log.notes}</td>
                                <td className="px-4 py-4 text-right text-[8px] font-black uppercase text-slate-400">SOWJANYA</td>
                             </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
             ) : (
               <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-200 bg-white p-20 text-center">
                  <div><i className="fas fa-clipboard-list text-slate-100 text-6xl mb-4"></i><p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Select patient record to view command timeline</p></div>
               </div>
             )}
          </div>
        </div>
      )}

      {/* MODALS */}
      {showAssignForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
           <div className="bg-white w-full max-w-lg border border-slate-400 shadow-2xl animate-scaleIn">
              <div className="p-3 bg-blue-900 text-white flex justify-between items-center"><h3 className="text-[10px] font-black uppercase tracking-widest">Patient Ward Allocation Terminal</h3><button onClick={()=>setShowAssignForm(false)} className="w-8 h-8"><i className="fas fa-times"></i></button></div>
              <form onSubmit={handleAssignPatient} className="p-8 space-y-6">
                 <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Patient Profile Link</label><select name="patient_id" required className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase">
                    {patients.filter(p=>p.status==='Registered').map(p=>(<option key={p.patient_id} value={p.patient_id}>{p.name} ({p.patient_id})</option>))}
                 </select></div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Select Bed ID</label><select name="bed_id" required className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase">
                       {beds.filter(b=>b.status==='Available').map(b=>(<option key={b.bed_id} value={b.bed_id}>{b.bed_id} - {b.type}</option>))}
                    </select></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Clinical Shift</label><select name="shift" className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase"><option>Morning</option><option>Evening</option><option>Night</option></select></div>
                 </div>
                 <div className="p-4 bg-slate-50 border border-slate-100 flex items-start space-x-3">
                    <input type="checkbox" name="isolation" className="w-4 h-4 accent-rose-600 mt-0.5" /><div className="space-y-0.5"><p className="text-[10px] font-black uppercase text-slate-700">Flag for Isolation Protocol?</p><p className="text-[8px] font-bold text-slate-400 uppercase tracking-tight">Requires full PPE and specialized cleaning cycle</p></div>
                 </div>
                 <div className="flex space-x-2 pt-4">
                    <button type="button" onClick={()=>setShowAssignForm(false)} className="flex-1 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase">Abort</button>
                    <button type="submit" className="flex-1 py-3 bg-blue-600 text-white text-[10px] font-black uppercase shadow-xl">Confirm Allocation</button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {showLogForm && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
           <div className="bg-white w-full max-w-4xl border border-slate-400 shadow-2xl animate-scaleIn flex flex-col h-[90vh]">
              <div className="p-3 bg-emerald-900 text-white flex justify-between items-center shrink-0"><h3 className="text-[10px] font-black uppercase tracking-widest">Multi-System Nursing Log: {selectedPatient.name}</h3><button onClick={()=>setShowLogForm(false)} className="w-8 h-8"><i className="fas fa-times"></i></button></div>
              <div className="p-8 space-y-8 overflow-y-auto flex-1 scrollbar-thin bg-white">
                 <div>
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 border-b pb-1 flex items-center"><i className="fas fa-heartbeat mr-2 text-rose-500"></i> Vital Signs Matrix</h4>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                       {['BP (mmHg)', 'HR (bpm)', 'TEMP (C)', 'SpO2 (%)', 'RR (/m)', 'PAIN (0-10)'].map((l, i) => (
                         <div key={i} className="space-y-1"><label className="text-[8px] font-black text-slate-400 uppercase leading-none">{l}</label><input className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-black" placeholder="--" /></div>
                       ))}
                    </div>
                 </div>

                 <div>
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 border-b pb-1 flex items-center"><i className="fas fa-pills mr-2 text-blue-500"></i> Clinical Interventions</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-4">
                          <p className="text-[9px] font-black text-slate-500 uppercase">Medication Administered</p>
                          <div className="p-3 border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center">
                             <button 
                               onClick={() => alert("Fetching active pharmacy orders for " + selectedPatient.name + "...")}
                               type="button" 
                               className="text-[9px] font-black uppercase text-blue-500 hover:underline"
                             >
                               + Link Pharmacy Order
                             </button>
                           </div>
                       </div>
                       <div className="space-y-4">
                          <p className="text-[9px] font-black text-slate-500 uppercase">IV Fluids / Intake-Output</p>
                          <div className="grid grid-cols-2 gap-2">
                             <input className="bg-slate-50 border border-slate-100 p-2 text-xs font-bold" placeholder="Fluid Type" />
                             <input className="bg-slate-50 border border-slate-100 p-2 text-xs font-bold" placeholder="Rate (ml/h)" />
                          </div>
                       </div>
                    </div>
                 </div>

                 <div>
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 border-b pb-1 flex items-center"><i className="fas fa-notes-medical mr-2 text-emerald-500"></i> Narrative Observations</h4>
                    <textarea rows={6} value={logNotes} onChange={e=>setLogNotes(e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-4 text-sm font-bold resize-none focus:bg-white outline-none" placeholder="Enter comprehensive clinical notes (Min 20 chars)..." />
                 </div>
              </div>
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-2 shrink-0">
                 <button onClick={()=>setShowLogForm(false)} className="px-6 py-2.5 bg-white border border-slate-200 text-[10px] font-black uppercase text-slate-400">Abort Entry</button>
                 <button onClick={handleSaveLog} className="px-10 py-2.5 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest shadow-xl">Authorize & Commit Log</button>
              </div>
           </div>
        </div>
      )}

      {showBedForm && selectedBed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
           <div className="bg-white w-full max-w-sm border border-slate-400 shadow-2xl animate-scaleIn">
              <div className="p-3 bg-slate-900 text-white flex justify-between items-center"><h3 className="text-[10px] font-black uppercase tracking-widest">Bed Control: {selectedBed.bed_id}</h3><button onClick={()=>setShowBedForm(false)} className="w-8 h-8"><i className="fas fa-times"></i></button></div>
              <div className="p-6 space-y-6">
                 <div className="space-y-4">
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Operational Status</label><select className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs font-black uppercase"><option>Available</option><option>Occupied</option><option>Under Maintenance</option><option>Reserved</option></select></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase">Cleaning Status</label><select className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs font-black uppercase"><option>Cleaned</option><option>Pending</option><option>Needs Attention</option></select></div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100">
                       <span className="text-[10px] font-black uppercase text-slate-700">Isolation Protocol</span>
                       <input type="checkbox" defaultChecked={selectedBed.isolation_flag} className="w-4 h-4 accent-rose-600" />
                    </div>
                 </div>
                 <div className="pt-4 flex flex-col space-y-2">
                    <button onClick={()=>setShowBedForm(false)} className="w-full py-3 bg-slate-900 text-white text-[10px] font-black uppercase shadow-xl tracking-widest">Save Operational Settings</button>
                    <button onClick={()=>setShowBedForm(false)} className="w-full py-3 bg-white border border-slate-200 text-[10px] font-black uppercase text-slate-400">Cancel</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default NursePortal;
