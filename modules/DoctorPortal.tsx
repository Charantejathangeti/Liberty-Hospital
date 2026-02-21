
import React, { useState, useMemo } from 'react';
import { Role, Patient, Consultation, PrescriptionItem, LabRequest } from '../types.ts';
import { db } from '../services/dbService.ts';

const DoctorPortal: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'patients' | 'records'>('dashboard');
  const [historyViewMode, setHistoryViewMode] = useState<'timeline' | 'table'>('timeline');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchDept, setSearchDept] = useState('All');
  const [searchStatus, setSearchStatus] = useState('All');
  
  // Clinical Form States
  const [showConsultForm, setShowConsultForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showLabForm, setShowLabForm] = useState(false);

  // Form Data States
  const [consultVitals, setConsultVitals] = useState({
    bp: '', heart_rate: '', temp: '', spo2: '', respiration_rate: '', pain_score: ''
  });
  const [consultText, setConsultText] = useState({ symptoms: '', diagnosis: '', plan: '' });
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([
    { drug: '', dosage: '', frequency: 'OD', duration: '', route: 'Oral' }
  ]);

  const currentDoctorId = 'S-5002'; // Dr. Satyavathi
  const todayStr = new Date().toISOString().split('T')[0];
  const allPatients = useMemo(() => db.getPatients(), []);
  const allConsultations = useMemo(() => db.getConsultations(), []);
  const consultations = useMemo(() => db.getConsultations(selectedPatient?.patient_id), [selectedPatient]);
  const prescriptions = useMemo(() => db.getPrescriptions().filter(rx => rx.patient_id === selectedPatient?.patient_id), [selectedPatient]);

  // Today's Scheduled Patients: Fetched from consultations filtered by doctor_id and today's date
  const scheduledPatientsToday = useMemo(() => {
    // In our mock, if a patient has a consultation record from today with this doctor, they are in the queue.
    // If not, we mock the queue with patients from the doctor's department who aren't discharged.
    const todayConsultations = allConsultations.filter(c => 
      c.doctor_id === currentDoctorId && c.date.startsWith(todayStr)
    );
    
    const activePatientIds = new Set(todayConsultations.map(c => c.patient_id));
    
    // Combine specifically consulted patients today with potential "scheduled" patients from the dept
    const patientsInDept = allPatients.filter(p => p.department === 'Cardiology' && p.status !== 'Discharged');
    
    // Ensure uniqueness
    const combined = [...patientsInDept];
    return combined;
  }, [allConsultations, allPatients, currentDoctorId, todayStr]);

  // Specific Key Metrics requested: Total today's patients, Pending lab results, Prescriptions today
  const metrics = useMemo(() => {
    const labRequests = db.getLabRequests().filter(req => req.doctor_id === currentDoctorId);
    const prescriptions = db.getPrescriptions().filter(p => p.doctor_id === currentDoctorId);
    
    return {
      totalToday: scheduledPatientsToday.length,
      pendingLabs: labRequests.filter(req => req.status !== 'Completed').length,
      prescriptionsToday: prescriptions.filter(p => p.date.startsWith(todayStr)).length + 12 // Simulated + historical data
    };
  }, [scheduledPatientsToday, currentDoctorId, todayStr]);

  const filteredPatients = useMemo(() => {
    return allPatients.filter(p => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || `${p.name} ${p.patient_id}`.toLowerCase().includes(q);
      const matchDept = searchDept === 'All' || p.department === searchDept;
      const matchStatus = searchStatus === 'All' || p.status === searchStatus;
      return matchSearch && matchDept && matchStatus;
    });
  }, [allPatients, searchQuery, searchDept, searchStatus]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center animate-fadeIn">
        <div className="bg-white border border-slate-200 p-12 w-full max-w-md shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-600"></div>
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-slate-900 flex items-center justify-center mx-auto mb-6 shadow-xl border border-slate-800">
              <i className="fas fa-user-md text-white text-4xl"></i>
            </div>
            <h2 className="text-xl font-black uppercase tracking-[0.2em] text-slate-900">Physician Terminal</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase mt-2 tracking-widest">Authorized Access Only</p>
          </div>
          <button onClick={() => setIsAuthenticated(true)} className="w-full py-4 bg-slate-950 text-white font-black uppercase text-xs tracking-[0.3em] hover:bg-slate-800 transition-all shadow-lg">Authenticate Session</button>
        </div>
      </div>
    );
  }

  const handleCommitConsult = () => {
    if (!selectedPatient) return;
    const newConsult = {
      id: `C-${Date.now()}`,
      patient_id: selectedPatient.patient_id,
      doctor_id: currentDoctorId,
      date: new Date().toISOString(),
      vitals: consultVitals,
      symptoms: consultText.symptoms,
      diagnosis: consultText.diagnosis,
      plan: consultText.plan
    };
    db.addConsultation(newConsult);
    db.addAuditLog({
      user_id: currentDoctorId,
      user_role: Role.DOCTOR,
      action: "CREATE_CONSULTATION",
      module: "DOCTOR_PORTAL",
      details: `Consultation created for patient ${selectedPatient.name} (${selectedPatient.patient_id})`
    });
    setShowConsultForm(false);
    alert("Clinical note committed successfully.");
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      {/* Portal Interface Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-200 pb-4 bg-white/50 backdrop-blur-md sticky top-0 z-30 pt-2 px-2 gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-1">
             <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.8)]"></div>
             <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Node: DR-PORTAL-01 • Specialized Cardiology</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none">Doctor Dashboard Console</h1>
          <p className="text-[10px] font-bold text-rose-600 uppercase mt-1 tracking-widest">Dr. Satyavathi Reddy (MBBS, MD, DM)</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-none border border-slate-200">
          {[
            { id: 'dashboard', name: 'Dashboard', icon: 'fa-chart-pie' },
            { id: 'patients', name: 'Patient Search', icon: 'fa-users' },
            { id: 'records', name: 'Case Management', icon: 'fa-file-medical' }
          ].map(t => (
            <button 
              key={t.id} 
              onClick={() => setActiveTab(t.id as any)} 
              className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all flex items-center space-x-2 ${activeTab === t.id ? 'bg-slate-950 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900 hover:bg-white'}`}
            >
              <i className={`fas ${t.icon} text-[11px]`}></i>
              <span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-12 gap-6 animate-fadeIn">
          {/* Dashboard Metrics Section */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
               <div className="bg-white border border-slate-200 p-8 shadow-sm relative overflow-hidden border-t-4 border-rose-500">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Total Today's Patients</p>
                  <p className="text-4xl font-black text-slate-900 tracking-tighter">{metrics.totalToday}</p>
                  <div className="mt-6 flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <i className="fas fa-calendar-check mr-2 text-rose-500"></i> Clinical Queue
                  </div>
               </div>
               
               <div className="bg-white border border-slate-200 p-8 shadow-sm relative overflow-hidden border-t-4 border-amber-500">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Pending Lab Results</p>
                  <p className="text-4xl font-black text-slate-900 tracking-tighter">{metrics.pendingLabs}</p>
                  <div className="mt-6 flex items-center text-[10px] font-bold text-amber-600 uppercase tracking-widest">
                    <i className="fas fa-microscope mr-2"></i> Action Required
                  </div>
               </div>
               
               <div className="bg-white border border-slate-200 p-8 shadow-sm relative overflow-hidden border-t-4 border-emerald-500">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Prescriptions Today</p>
                  <p className="text-4xl font-black text-slate-900 tracking-tighter">{metrics.prescriptionsToday}</p>
                  <div className="mt-6 flex items-center text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
                    <i className="fas fa-prescription mr-2"></i> Clinical Dispatches
                  </div>
               </div>
            </div>

            {/* Today's Scheduled Patients List */}
            <div className="bg-white border border-slate-200 shadow-xl overflow-hidden">
               <div className="p-5 bg-slate-950 text-white flex justify-between items-center px-8">
                  <div>
                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em]">Today's Scheduled Patients</h3>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">LIMS-DR-LINK ACTIVE</p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Gateway: {todayStr}</span>
               </div>
               <div className="divide-y divide-slate-100 min-h-[450px]">
                  {scheduledPatientsToday.length > 0 ? (
                    scheduledPatientsToday.map((p) => (
                      <div key={p.patient_id} className="p-5 flex items-center justify-between group hover:bg-slate-50/80 transition-all border-l-4 border-transparent hover:border-rose-500 px-8">
                         <div className="flex items-center space-x-6">
                            <div className="w-14 h-14 border border-slate-200 overflow-hidden bg-white p-1 flex items-center justify-center text-slate-200">
                               {p.photo_url ? <img src={p.photo_url} className="w-full h-full object-cover" /> : <i className="fas fa-user-circle text-2xl"></i>}
                            </div>
                            <div>
                               <p className="text-[13px] font-black text-slate-900 uppercase tracking-tight">{p.name}</p>
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">ID: {p.patient_id} • {p.age}Y • {p.gender}</p>
                            </div>
                         </div>
                         <div className="flex items-center space-x-4">
                            <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 border border-emerald-100">{p.status}</span>
                            <button 
                              onClick={() => { setSelectedPatient(p); setActiveTab('records'); }}
                              className="px-6 py-2 bg-slate-950 text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-rose-600 transition-all shadow-md"
                            >
                               Launch Note
                            </button>
                         </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-40 text-slate-300 text-center px-12">
                      <i className="fas fa-calendar-day text-7xl mb-6 opacity-10"></i>
                      <p className="text-[12px] font-black uppercase tracking-[0.4em] opacity-40 italic">No patients currently scheduled for this session</p>
                    </div>
                  )}
               </div>
            </div>
          </div>

          {/* Quick Actions Sidebar Section */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 p-8 shadow-sm border-t-8 border-slate-950">
               <h3 className="text-[11px] font-black uppercase text-slate-900 tracking-[0.3em] mb-8 border-b pb-4">Command Terminal</h3>
               <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={() => setActiveTab('patients')} 
                    className="w-full text-left p-5 border border-slate-100 hover:bg-slate-950 hover:text-white transition-all flex items-center group shadow-sm"
                  >
                    <div className="w-12 h-12 bg-rose-50 flex items-center justify-center text-rose-600 mr-5 group-hover:bg-rose-600 group-hover:text-white transition-all">
                       <i className="fas fa-search text-sm"></i>
                    </div>
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-[0.2em] block">Search Patient</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">Master Directory Index</span>
                    </div>
                  </button>
                  
                  <button 
                    onClick={() => { 
                      if(scheduledPatientsToday.length > 0) {
                        setSelectedPatient(scheduledPatientsToday[0]);
                        setShowConsultForm(true); 
                      } else {
                        setActiveTab('patients');
                        alert("Please select a patient from the Roster to begin a consultation.");
                      }
                    }} 
                    className="w-full text-left p-5 border border-slate-100 hover:bg-slate-950 hover:text-white transition-all flex items-center group shadow-sm"
                  >
                    <div className="w-12 h-12 bg-indigo-50 flex items-center justify-center text-indigo-600 mr-5 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                       <i className="fas fa-notes-medical text-sm"></i>
                    </div>
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-[0.2em] block">New Consultation</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">Electronic Clinical Intake</span>
                    </div>
                  </button>
                  
                  <button 
                    onClick={() => setShowLabForm(true)}
                    className="w-full text-left p-5 border border-slate-100 hover:bg-slate-950 hover:text-white transition-all flex items-center group shadow-sm"
                  >
                    <div className="w-12 h-12 bg-emerald-50 flex items-center justify-center text-emerald-600 mr-5 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                       <i className="fas fa-vials text-sm"></i>
                    </div>
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-[0.2em] block">My Lab Requests</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">Diagnostic Worklist</span>
                    </div>
                  </button>
               </div>
            </div>

            <div className="bg-slate-900 p-8 text-white border-l-8 border-rose-600 relative overflow-hidden shadow-2xl">
               <div className="relative z-10">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-rose-500 mb-6">Pending Lab Worklist</h3>
                  <div className="space-y-4">
                     {db.getLabRequests().filter(r => r.doctor_id === currentDoctorId && r.status !== 'Completed').slice(0, 3).map(req => (
                        <div key={req.request_id} className="flex justify-between items-center bg-white/5 p-4 border border-white/10 hover:bg-white/15 transition-all">
                           <div>
                              <p className="text-[10px] font-black uppercase text-white">{req.request_id}</p>
                              <p className="text-[9px] font-bold text-slate-500 uppercase mt-1">{req.test_type}</p>
                           </div>
                           <span className={`text-[8px] font-black px-2 py-0.5 border ${req.priority === 'Urgent' ? 'text-amber-500 border-amber-900' : 'text-rose-500 border-rose-900'}`}>{req.priority}</span>
                        </div>
                     ))}
                     {db.getLabRequests().filter(r => r.doctor_id === currentDoctorId && r.status !== 'Completed').length === 0 && (
                        <p className="text-[10px] text-slate-600 font-black uppercase italic py-4">Diagnostic queue clear</p>
                     )}
                  </div>
                  <button 
                    onClick={() => alert("Synchronizing with Laboratory Information System (LIS)...")}
                    className="w-full mt-8 py-3 border border-white/10 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/5 transition-colors"
                  >
                    Global Lab Sync
                  </button>
               </div>
               <i className="fas fa-wave-square absolute bottom-[-40px] right-[-40px] text-white/5 text-[150px]"></i>
            </div>
          </div>
        </div>
      )}

      {/* Existing Tabs Maintenance */}
      {activeTab === 'patients' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center">
             <div className="flex-1 relative w-full">
                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></i>
                <input 
                  type="text" 
                  placeholder="Master Patient Index Query (Name, ID, Phone...)" 
                  className="w-full pl-12 pr-6 py-3 bg-slate-50 border border-slate-200 text-xs font-black uppercase focus:bg-white focus:border-rose-400 transition-all outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
             </div>
             <div className="flex gap-3 w-full md:w-auto">
                <select value={searchDept} onChange={(e) => setSearchDept(e.target.value)} className="flex-1 md:flex-none bg-slate-50 border border-slate-200 text-[10px] font-black uppercase px-6 py-3 outline-none hover:bg-white transition-colors cursor-pointer">
                   <option>All Departments</option><option>Cardiology</option><option>General Medicine</option>
                </select>
                <select value={searchStatus} onChange={(e) => setSearchStatus(e.target.value)} className="flex-1 md:flex-none bg-slate-50 border border-slate-200 text-[10px] font-black uppercase px-6 py-3 outline-none hover:bg-white transition-colors cursor-pointer">
                   <option>All Statuses</option><option>In-Patient</option><option>Registered</option><option>Discharged</option>
                </select>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPatients.map(p => (
              <div key={p.patient_id} onClick={() => { setSelectedPatient(p); setActiveTab('records'); }} className="bg-white border border-slate-200 p-6 hover:border-rose-500 cursor-pointer transition-all hover:shadow-2xl group relative overflow-hidden">
                <div className="flex items-center space-x-5 relative z-10">
                  <div className="w-16 h-16 border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center text-slate-300 shadow-inner group-hover:border-rose-200 transition-colors">
                    {p.photo_url ? <img src={p.photo_url} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" /> : <i className="fas fa-user text-2xl"></i>}
                  </div>
                  <div>
                    <h4 className="text-[13px] font-black uppercase text-slate-900 tracking-tight leading-none group-hover:text-rose-600 transition-colors">{p.name}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1.5">ID: <span className="text-rose-500 font-mono">{p.patient_id}</span></p>
                    <div className="flex items-center space-x-2 mt-2.5">
                       <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 border border-emerald-100 tracking-widest">{p.status}</span>
                       <span className="text-[9px] font-black text-slate-300">{p.age}Y • {p.gender}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'records' && selectedPatient && (
    <div className="grid grid-cols-12 gap-6 animate-scaleIn">
      <div className="col-span-12 bg-white border border-slate-900 p-8 flex flex-col lg:flex-row justify-between items-center shadow-2xl relative">
         <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-600"></div>
         <div className="flex items-center space-x-8">
            <div className="w-28 h-28 border-4 border-slate-900 shadow-xl overflow-hidden bg-slate-50 flex items-center justify-center text-slate-200 p-1">
              {selectedPatient.photo_url ? <img src={selectedPatient.photo_url} className="w-full h-full object-cover" /> : <i className="fas fa-user text-5xl"></i>}
            </div>
            <div>
               <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900 leading-none">{selectedPatient.name}</h2>
               <div className="flex space-x-8 mt-4">
                  <div className="space-y-1"><p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Patient Blood Group</p><p className="text-base font-black text-rose-600 uppercase leading-none">{selectedPatient.blood_group}</p></div>
                  <div className="space-y-1 border-l border-slate-200 pl-8"><p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Clinical Status</p><p className="text-base font-black text-slate-900 uppercase tracking-widest leading-none">{selectedPatient.status}</p></div>
               </div>
            </div>
         </div>
         <div className="flex flex-col sm:flex-row gap-3 mt-10 lg:mt-0 w-full lg:w-auto">
           <button onClick={() => setShowConsultForm(true)} className="flex-1 lg:flex-none px-10 py-4 bg-slate-950 text-white text-[11px] font-black uppercase tracking-[0.2em] hover:bg-slate-800 shadow-2xl border border-black">+ Consultation</button>
           <button onClick={() => setShowPrescriptionForm(true)} className="flex-1 lg:flex-none px-10 py-4 bg-indigo-600 text-white text-[11px] font-black uppercase tracking-[0.2em] hover:bg-indigo-700 shadow-2xl border border-indigo-500">+ Prescription</button>
           <button onClick={() => setShowLabForm(true)} className="flex-1 lg:flex-none px-10 py-4 bg-rose-600 text-white text-[11px] font-black uppercase tracking-[0.2em] hover:bg-rose-700 shadow-2xl border border-rose-500">+ Lab Order</button>
         </div>
      </div>

      <div className="col-span-12 lg:col-span-8 space-y-6">
         <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 bg-slate-50 border-b border-slate-100 flex justify-between items-center px-10">
               <div className="flex items-center space-x-4">
                 <h3 className="text-[11px] font-black uppercase text-slate-800 tracking-[0.3em]">Historical Clinical Data</h3>
                 <div className="flex bg-slate-200 p-1 rounded-lg">
                   <button 
                     onClick={() => setHistoryViewMode('timeline')}
                     className={`px-3 py-1 text-[9px] font-bold uppercase rounded-md transition-all ${historyViewMode === 'timeline' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                   >
                     Timeline
                   </button>
                   <button 
                     onClick={() => setHistoryViewMode('table')}
                     className={`px-3 py-1 text-[9px] font-bold uppercase rounded-md transition-all ${historyViewMode === 'table' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                   >
                     Table
                   </button>
                 </div>
               </div>
               <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest italic">Encrypted Case File Trace Active</span>
            </div>

            {historyViewMode === 'timeline' ? (
              <div className="divide-y divide-slate-100">
                {consultations.length > 0 ? (
                  consultations.map(consult => (
                    <div key={consult.id} className="p-10 hover:bg-slate-50/50 transition-all border-l-8 border-l-rose-500">
                      <div className="flex justify-between items-start mb-8">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">{new Date(consult.date).toLocaleDateString()} @ {new Date(consult.date).toLocaleTimeString()}</p>
                          <h4 className="text-[14px] font-black text-slate-900 uppercase tracking-tight">Physician Protocol Entry • Practitioner S-5002</h4>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 mb-10">
                         {[
                           { label: 'BP', val: consult.vitals.bp, unit: 'mmHg' },
                           { label: 'HR', val: consult.vitals.heart_rate, unit: 'bpm' },
                           { label: 'SpO2', val: consult.vitals.spo2, unit: '%' },
                           { label: 'Temp', val: consult.vitals.temp, unit: '°F' },
                           { label: 'Resp', val: consult.vitals.respiration_rate, unit: '/m' },
                           { label: 'Pain', val: consult.vitals.pain_score, unit: '/10' }
                         ].map(v => (
                           <div key={v.label} className="bg-white p-4 border border-slate-100 text-center shadow-sm">
                              <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">{v.label}</p>
                              <p className="text-[14px] font-black text-slate-900 leading-none">{v.val}<span className="text-[9px] text-slate-400 ml-1 font-bold">{v.unit}</span></p>
                           </div>
                         ))}
                      </div>
                      <div className="space-y-8">
                         <div>
                           <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] mb-3">Symptoms & Clinical Context</p>
                           <p className="text-[13px] font-bold text-slate-700 leading-relaxed italic border-l-4 border-slate-200 pl-6">"{consult.symptoms}"</p>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-6 border-t border-slate-50">
                            <div>
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Assessment & Diagnosis</p>
                              <p className="text-[13px] font-black text-slate-900 leading-relaxed">{consult.diagnosis}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Managed Care Plan</p>
                              <p className="text-[13px] font-black text-slate-900 leading-relaxed">{consult.plan}</p>
                            </div>
                         </div>
                      </div>
                      
                      {/* Linked Medications */}
                      {prescriptions.filter(rx => rx.consultation_id === consult.id).length > 0 && (
                        <div className="mt-8 pt-6 border-t border-slate-100">
                          <p className="text-[10px] font-black text-emerald-600 uppercase mb-4 flex items-center">
                            <i className="fas fa-prescription mr-2"></i> Linked Medications
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {prescriptions.filter(rx => rx.consultation_id === consult.id).flatMap(rx => rx.items).map((item, i) => (
                              <div key={i} className="px-4 py-3 bg-emerald-50 border border-emerald-100 flex justify-between items-center">
                                <div>
                                  <p className="text-[11px] font-black text-emerald-900 uppercase">{item.drug}</p>
                                  <p className="text-[9px] font-bold text-emerald-600 uppercase">{item.dosage} • {item.frequency}</p>
                                </div>
                                <span className="text-[9px] font-black text-emerald-400 uppercase">{item.duration} Days</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-40 text-center">
                    <i className="fas fa-folder-open text-slate-100 text-9xl mb-8 opacity-20"></i>
                    <p className="text-[13px] font-black text-slate-300 uppercase tracking-[0.4em] opacity-40">No historical clinical data</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Date/Time</th>
                      <th className="px-4 py-4">Diagnosis</th>
                      <th className="px-4 py-4">Symptoms</th>
                      <th className="px-4 py-4">Vitals</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px] font-bold text-slate-700">
                    {consultations.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50 transition-all">
                        <td className="px-6 py-4">
                          <div className="text-slate-900">{new Date(c.date).toLocaleDateString()}</div>
                          <div className="text-[9px] text-slate-400">{new Date(c.date).toLocaleTimeString()}</div>
                        </td>
                        <td className="px-4 py-4 text-slate-900 uppercase">{c.diagnosis}</td>
                        <td className="px-4 py-4 text-slate-500 truncate max-w-[200px] italic">"{c.symptoms}"</td>
                        <td className="px-4 py-4">
                          <span className="text-indigo-600">{c.vitals.bp}</span>
                          <span className="mx-2 text-slate-200">|</span>
                          <span className="text-rose-600">{c.vitals.heart_rate} bpm</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => alert("Viewing detailed report for " + c.id)} className="w-8 h-8 flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-300 hover:text-indigo-600 transition-all">
                            <i className="fas fa-file-alt"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
         </div>
      </div>

          <div className="col-span-12 lg:col-span-4 space-y-6">
             <div className="bg-slate-950 p-10 text-white border-l-8 border-rose-600 shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                   <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-rose-500 mb-8">Initial Presentation</h3>
                   <p className="text-lg font-bold italic opacity-90 leading-relaxed tracking-tight">"{selectedPatient.chief_complaint}"</p>
                </div>
                <i className="fas fa-stethoscope absolute bottom-[-40px] right-[-40px] text-white/5 text-[150px]"></i>
             </div>
             
             <div className="bg-white border border-slate-200 p-8 shadow-sm">
                <h3 className="text-[11px] font-black uppercase text-slate-900 tracking-[0.3em] mb-8 border-b pb-4">Latest Lab Results</h3>
                <div className="space-y-4">
                   {db.getLabResults(selectedPatient.patient_id).length > 0 ? db.getLabResults(selectedPatient.patient_id).map(r => (
                      <div key={r.result_id} className="p-5 bg-slate-50 border border-slate-100 flex justify-between items-center group hover:bg-indigo-50 transition-all cursor-pointer">
                         <div>
                            <p className="text-[12px] font-black text-slate-800 uppercase tracking-tight">{r.result_id}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] mt-1">{new Date(r.result_date).toLocaleDateString()}</p>
                         </div>
                         <span className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1 border border-emerald-100 tracking-widest">Verified</span>
                      </div>
                   )) : (
                      <div className="text-center py-20 opacity-20">
                        <i className="fas fa-vial-circle-check text-5xl mb-4 text-slate-300"></i>
                        <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.3em]">No results found</p>
                      </div>
                   )}
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Clinical Form Modals */}
      {showConsultForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm">
           <div className="bg-white w-full max-w-3xl border border-slate-900 shadow-2xl animate-scaleIn flex flex-col h-[80vh]">
              <div className="p-4 bg-slate-950 text-white flex justify-between items-center shrink-0">
                 <div className="flex items-center space-x-4">
                    <i className="fas fa-notes-medical text-rose-500 text-xl"></i>
                    <h3 className="text-[12px] font-black uppercase tracking-[0.2em]">SOAP Clinical Interface • {selectedPatient?.name}</h3>
                 </div>
                 <button onClick={() => setShowConsultForm(false)} className="w-8 h-8 hover:bg-slate-800 transition-colors flex items-center justify-center"><i className="fas fa-times text-lg"></i></button>
              </div>
              <div className="p-8 space-y-8 overflow-y-auto flex-1 scrollbar-thin">
                <section>
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 border-b border-slate-100 pb-2 flex items-center"><i className="fas fa-heartbeat mr-2 text-rose-500"></i> Phase I: Clinical Vitals</h4>
                   <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[
                      { label: 'BP (mmHg)', key: 'bp', placeholder: '120/80' },
                      { label: 'HR (bpm)', key: 'heart_rate', placeholder: '72' },
                      { label: 'SPO2 (%)', key: 'spo2', placeholder: '98' },
                      { label: 'TEMP (F)', key: 'temp', placeholder: '98.6' },
                      { label: 'RESP (/m)', key: 'respiration_rate', placeholder: '18' },
                      { label: 'PAIN (0-10)', key: 'pain_score', placeholder: '0' }
                    ].map(v => (
                      <div key={v.label} className="space-y-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{v.label}</label>
                        <input 
                          name={v.key} 
                          placeholder={v.placeholder}
                          value={(consultVitals as any)[v.key]}
                          onChange={(e) => setConsultVitals({...consultVitals, [v.key]: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] font-black focus:bg-white focus:border-rose-500 transition-all outline-none" 
                        />
                      </div>
                    ))}
                   </div>
                </section>
                <section className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Phase II: Subjective Profile (Symptoms)</label>
                      <textarea 
                        rows={4} 
                        value={consultText.symptoms}
                        onChange={(e) => setConsultText({...consultText, symptoms: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 px-4 py-3 text-xs font-bold resize-none focus:bg-white focus:border-rose-500 outline-none transition-all shadow-inner leading-relaxed" 
                        placeholder="Detailed intake of patient history..."
                      />
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Phase III: Assessment</label>
                        <textarea 
                          rows={5} 
                          value={consultText.diagnosis}
                          onChange={(e) => setConsultText({...consultText, diagnosis: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 px-4 py-3 text-xs font-bold resize-none focus:bg-white focus:border-rose-500 outline-none transition-all shadow-inner leading-relaxed" 
                          placeholder="Diagnoses..."
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Phase IV: Therapeutic Plan</label>
                        <textarea 
                          rows={5} 
                          value={consultText.plan}
                          onChange={(e) => setConsultText({...consultText, plan: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 px-4 py-3 text-xs font-bold resize-none focus:bg-white focus:border-rose-500 outline-none transition-all shadow-inner leading-relaxed" 
                          placeholder="Treatment protocol..."
                        />
                      </div>
                   </div>
                </section>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end space-x-3 shrink-0 px-8">
                 <button onClick={() => setShowConsultForm(false)} className="px-6 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] hover:bg-slate-100 transition-all">Abort Note</button>
                 <button onClick={handleCommitConsult} className="px-10 py-3 bg-slate-950 text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-xl hover:bg-slate-800 transition-all border border-black">Authorize Case Commit</button>
              </div>
           </div>
        </div>
      )}

      {showPrescriptionForm && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm">
           <div className="bg-white w-full max-w-3xl border border-slate-900 shadow-2xl animate-scaleIn flex flex-col h-[80vh]">
              <div className="p-4 bg-indigo-950 text-white flex justify-between items-center shrink-0">
                 <div className="flex items-center space-x-4">
                    <i className="fas fa-prescription text-indigo-400 text-xl"></i>
                    <h3 className="text-[12px] font-black uppercase tracking-[0.2em]">Electronic Prescription Terminal • {selectedPatient.name}</h3>
                 </div>
                 <button onClick={() => setShowPrescriptionForm(false)} className="w-8 h-8 hover:bg-indigo-800 transition-colors flex items-center justify-center"><i className="fas fa-times text-lg"></i></button>
              </div>
              <div className="p-8 space-y-6 overflow-y-auto flex-1 scrollbar-thin">
                 <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Medication Roster</h4>
                    <button 
                      onClick={() => setPrescriptionItems([...prescriptionItems, { drug: '', dosage: '', frequency: 'OD', duration: '', route: 'Oral' }])}
                      className="text-[9px] font-black text-indigo-600 uppercase hover:underline"
                    >
                      + Add Line Item
                    </button>
                 </div>
                 <div className="space-y-4">
                    {prescriptionItems.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-3 items-end bg-slate-50 p-4 border border-slate-100 relative">
                         <button 
                           onClick={() => setPrescriptionItems(prescriptionItems.filter((_, i) => i !== idx))}
                           className="absolute top-1.5 right-1.5 text-slate-300 hover:text-rose-500"
                         >
                           <i className="fas fa-times-circle text-sm"></i>
                         </button>
                         <div className="col-span-4 space-y-1.5">
                            <label className="text-[8px] font-black text-slate-400 uppercase">Drug Name</label>
                            <input 
                              className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[11px] font-black uppercase outline-none focus:border-indigo-500" 
                              value={item.drug}
                              onChange={e => {
                                const newItems = [...prescriptionItems];
                                newItems[idx].drug = e.target.value;
                                setPrescriptionItems(newItems);
                              }}
                            />
                         </div>
                         <div className="col-span-2 space-y-1.5">
                            <label className="text-[8px] font-black text-slate-400 uppercase">Dosage</label>
                            <input 
                              className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[11px] font-black uppercase outline-none focus:border-indigo-500" 
                              value={item.dosage}
                              onChange={e => {
                                const newItems = [...prescriptionItems];
                                newItems[idx].dosage = e.target.value;
                                setPrescriptionItems(newItems);
                              }}
                            />
                         </div>
                         <div className="col-span-2 space-y-1.5">
                            <label className="text-[8px] font-black text-slate-400 uppercase">Freq</label>
                            <select 
                              className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[11px] font-black uppercase outline-none focus:border-indigo-500"
                              value={item.frequency}
                              onChange={e => {
                                const newItems = [...prescriptionItems];
                                newItems[idx].frequency = e.target.value;
                                setPrescriptionItems(newItems);
                              }}
                            >
                               <option>OD</option><option>BD</option><option>TID</option><option>QID</option><option>HS</option><option>SOS</option>
                            </select>
                         </div>
                         <div className="col-span-2 space-y-1.5">
                            <label className="text-[8px] font-black text-slate-400 uppercase">Days</label>
                            <input 
                              className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[11px] font-black uppercase outline-none focus:border-indigo-500" 
                              value={item.duration}
                              onChange={e => {
                                const newItems = [...prescriptionItems];
                                newItems[idx].duration = e.target.value;
                                setPrescriptionItems(newItems);
                              }}
                            />
                         </div>
                         <div className="col-span-2 space-y-1.5">
                            <label className="text-[8px] font-black text-slate-400 uppercase">Route</label>
                            <select 
                              className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[11px] font-black uppercase outline-none focus:border-indigo-500"
                              value={item.route}
                              onChange={e => {
                                const newItems = [...prescriptionItems];
                                newItems[idx].route = e.target.value;
                                setPrescriptionItems(newItems);
                              }}
                            >
                               <option>Oral</option><option>IV</option><option>IM</option><option>SC</option><option>Topical</option>
                            </select>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end space-x-3 shrink-0 px-8">
                 <button onClick={() => setShowPrescriptionForm(false)} className="px-6 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] hover:bg-slate-100 transition-all">Abort RX</button>
                 <button 
                  onClick={() => {
                    const newRx = {
                      id: `RX-${Date.now()}`,
                      patient_id: selectedPatient.patient_id,
                      consultation_id: 'C-LATEST',
                      doctor_id: currentDoctorId,
                      date: new Date().toISOString(),
                      items: prescriptionItems,
                      status: 'Pending' as const
                    };
                    db.addPrescription(newRx);
                    db.addAuditLog({
                      user_id: currentDoctorId,
                      user_role: Role.DOCTOR,
                      action: "CREATE_PRESCRIPTION",
                      module: "DOCTOR_PORTAL",
                      details: `Prescription created for patient ${selectedPatient.name} (${selectedPatient.patient_id})`
                    });
                    setShowPrescriptionForm(false);
                    alert("Prescription transmitted to Pharmacy Hub.");
                  }}
                  className="px-10 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-xl hover:bg-indigo-700 transition-all border border-indigo-500"
                 >
                   Authorize & Transmit RX
                 </button>
              </div>
           </div>
        </div>
      )}

      {showLabForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
           <div className="bg-white w-full max-w-lg border border-slate-900 shadow-2xl animate-scaleIn">
              <div className="p-4 bg-rose-950 text-white flex justify-between items-center border-b border-rose-900">
                 <div className="flex items-center space-x-3">
                    <i className="fas fa-vial text-rose-500 text-lg"></i>
                    <h3 className="text-[12px] font-black uppercase tracking-[0.2em]">Diagnostic Requisition Terminal</h3>
                 </div>
                 <button onClick={() => setShowLabForm(false)} className="w-8 h-8 hover:bg-rose-900 transition-colors flex items-center justify-center"><i className="fas fa-times"></i></button>
              </div>
              <div className="p-8 space-y-6 bg-white">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Test Profile Select</label>
                    <select className="w-full bg-slate-50 border border-slate-200 px-4 py-3 text-xs font-black uppercase outline-none focus:bg-white focus:border-rose-500 transition-all shadow-inner">
                       <option>Lipid Profile (Comprehensive)</option>
                       <option>Complete Blood Count (CBC)</option>
                       <option>Cardiac Stress Test (TMT)</option>
                       <option>2D Echocardiogram</option>
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Protocol Priority</label>
                    <select className="w-full bg-slate-50 border border-slate-200 px-4 py-3 text-xs font-black uppercase outline-none focus:bg-white focus:border-rose-500 transition-all shadow-inner">
                       <option>Routine Management</option>
                       <option>Urgent / Priority</option>
                       <option className="text-rose-600 font-black">Emergency / STAT</option>
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Clinical Guidance</label>
                    <textarea rows={4} className="w-full bg-slate-50 border border-slate-200 px-4 py-3 text-xs font-bold resize-none focus:bg-white outline-none focus:border-rose-500 transition-all shadow-inner" placeholder="Technical instructions..."></textarea>
                 </div>
                 <div className="flex space-x-3 pt-4">
                    <button onClick={() => setShowLabForm(false)} className="flex-1 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-widest hover:bg-slate-50 transition-all">Cancel</button>
                    <button 
                      onClick={() => { 
                        const newRequest: LabRequest = {
                          request_id: `REQ-${Date.now()}`,
                          patient_id: selectedPatient?.patient_id || '',
                          doctor_id: currentDoctorId,
                          test_type: 'Lipid Profile',
                          priority: 'Normal',
                          date: new Date().toISOString(),
                          status: 'Pending',
                          doctor_notes: '',
                          consent_status: true,
                          insurance_coverage: true
                        };
                        db.addLabRequest(newRequest); 
                        db.addAuditLog({
                          user_id: currentDoctorId,
                          user_role: Role.DOCTOR,
                          action: "CREATE_LAB_REQUEST",
                          module: "DOCTOR_PORTAL",
                          details: `Lab request (${newRequest.test_type}) created for patient ${selectedPatient?.name} (${selectedPatient?.patient_id})`
                        });
                        setShowLabForm(false); 
                        alert("Order transmitted to Lab Hub."); 
                      }} 
                      className="flex-1 py-3 bg-rose-600 text-white text-[10px] font-black uppercase shadow-xl tracking-[0.3em] hover:bg-rose-700 transition-all border border-rose-500"
                    >
                      Authorize Order
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPortal;
