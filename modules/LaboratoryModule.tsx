
import React, { useState, useMemo, useEffect } from 'react';
import { Role, LabRequest, LabSample, LabTestResult, LabReport, ResultParameter } from '../types.ts';
import { db } from '../services/dbService.ts';

const LaboratoryModule: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  const [activeTab, setActiveTab] = useState<'worklist' | 'samples' | 'results' | 'archive'>('worklist');
  const [searchQuery, setSearchQuery] = useState('');

  // Local Data State
  const [requests, setRequests] = useState<LabRequest[]>(db.getLabRequests());
  const [samples, setSamples] = useState<LabSample[]>(db.getLabSamples());
  const [results, setResults] = useState<LabTestResult[]>(db.getLabResults());

  // Modal / Interaction State
  const [selectedRequest, setSelectedRequest] = useState<LabRequest | null>(null);
  const [selectedSample, setSelectedSample] = useState<LabSample | null>(null);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [showResultEntryModal, setShowResultEntryModal] = useState(false);

  // Result Entry Local Form State
  const [entryParameters, setEntryParameters] = useState<ResultParameter[]>([
    { name: 'Hemoglobin', value: '', unit: 'g/dL', reference_range: '13.5-17.5', is_abnormal: false },
    { name: 'WBC Count', value: '', unit: 'x10^3/µL', reference_range: '4.5-11.0', is_abnormal: false },
    { name: 'Platelets', value: '', unit: 'x10^3/µL', reference_range: '150-450', is_abnormal: false }
  ]);

  const refreshData = () => {
    setRequests(db.getLabRequests());
    setSamples(db.getLabSamples());
    setResults(db.getLabResults());
  };

  // Logic: Filter Worklist
  const filteredWorklist = useMemo(() => {
    return requests.filter(r => 
      r.status !== 'Completed' &&
      (r.request_id.toLowerCase().includes(searchQuery.toLowerCase()) || 
       r.test_type.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [requests, searchQuery]);

  // WORKFLOW: SAMPLE COLLECTION
  const handleCollectSample = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    const newSample: LabSample = {
      sample_id: `SMP-${Date.now().toString().slice(-4)}`,
      patient_id: selectedRequest.patient_id,
      request_id: selectedRequest.request_id,
      collection_date: new Date().toISOString(),
      collector_id: 'S-5004', // Chiranjeevi
      sample_type: 'Blood',
      sample_condition: 'Good',
      storage_location: 'REFRIG-TEMP-02',
      status: 'Received'
    };

    db.addLabSample(newSample);
    db.updateLabRequestStatus(selectedRequest.request_id, 'Sample Collected');
    refreshData();
    setShowCollectionModal(false);
    setSelectedRequest(null);
    alert(`SAMPLE_LIMS: Sample ${newSample.sample_id} linked to Request ${selectedRequest.request_id}`);
  };

  // WORKFLOW: RESULT ENTRY
  const handleCommitResults = () => {
    if (!selectedSample) return;

    const newResult: LabTestResult = {
      result_id: `RES-${Date.now().toString().slice(-4)}`,
      request_id: selectedSample.request_id,
      patient_id: selectedSample.patient_id,
      technician_id: 'S-5004',
      result_date: new Date().toISOString(),
      parameters: entryParameters,
      attachments: [],
      verification_status: 'Pending'
    };

    db.addLabResult(newResult);
    db.updateLabRequestStatus(selectedSample.request_id, 'Completed');
    refreshData();
    setShowResultEntryModal(false);
    setSelectedSample(null);
    alert(`RESULT_COMMITTED: Diagnostic data for REQ-${selectedSample.request_id} sent for authorization.`);
  };

  const stats = useMemo(() => ({
    pending: requests.filter(r => r.status === 'Pending').length,
    urgent: requests.filter(r => r.priority === 'Emergency' || r.priority === 'Urgent').length,
    tat: "2.8h"
  }), [requests]);

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* Laboratory Header */}
      <div className="flex items-end justify-between border-b border-slate-200 pb-4 bg-white/50 backdrop-blur-sm sticky top-0 z-20 pt-2 px-2">
        <div className="flex flex-col">
          <div className="flex items-center space-x-3 mb-1">
             <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></div>
             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Diagnostic Station: HUB-LAB-01 • Analyzer Sync: STABLE</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Laboratory & Clinical Diagnostics</h1>
        </div>
        <div className="flex space-x-1">
          {[
            { id: 'worklist', name: 'Worklist Queue' },
            { id: 'samples', name: 'Sample Ledger' },
            { id: 'results', name: 'Result Entry' },
            { id: 'archive', name: 'Verified Archive' }
          ].map(t => (
            <button 
              key={t.id} 
              onClick={() => setActiveTab(t.id as any)} 
              className={`px-4 py-2 text-[9px] font-black uppercase tracking-widest border transition-all ${
                activeTab === t.id ? 'bg-slate-900 text-white border-black shadow-lg' : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'worklist' && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div className="bg-slate-950 p-8 text-white border-l-8 border-rose-600 shadow-2xl relative overflow-hidden">
               <div className="relative z-10 flex justify-between items-center">
                 <div>
                   <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500 mb-2">Operational Workflow Distribution</h3>
                   <p className="text-3xl font-black tracking-tighter">{stats.pending} Clinical Tests Pending</p>
                   <div className="mt-6 flex space-x-4">
                      <div className="bg-white/5 border border-white/10 px-4 py-2">
                         <p className="text-[8px] font-black uppercase text-rose-400">Urgent/STAT</p>
                         <p className="text-xl font-black">{stats.urgent}</p>
                      </div>
                      <div className="bg-white/5 border border-white/10 px-4 py-2">
                         <p className="text-[8px] font-black uppercase text-emerald-400">Mean TAT</p>
                         <p className="text-xl font-black">{stats.tat}</p>
                      </div>
                   </div>
                 </div>
                 <button 
                    onClick={() => alert("Synchronizing with Hospital Information System (HIS) Worklist...")}
                    className="px-6 py-3 bg-rose-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-rose-700 shadow-lg border border-rose-500"
                  >
                    Global Queue Sync
                  </button>
               </div>
               <i className="fas fa-microscope absolute bottom-[-50px] right-[-30px] text-white/5 text-[220px]"></i>
            </div>

            <div className="bg-white border border-slate-200 shadow-xl overflow-hidden">
               <div className="p-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center px-6">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-800">Pending Investigation Queue</h3>
                  <div className="relative w-64">
                    <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 text-[10px]"></i>
                    <input 
                      className="w-full bg-white border border-slate-200 pl-8 pr-3 py-1.5 text-[10px] font-black uppercase" 
                      placeholder="SCAN BARCODE OR SEARCH REQ..." 
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>
               </div>
               <table className="w-full text-left">
                  <thead className="bg-slate-900 text-[8px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4">Request Trace</th>
                      <th className="px-4 py-4">Investigation</th>
                      <th className="px-4 py-4 text-center">Priority</th>
                      <th className="px-4 py-4">Current Milestone</th>
                      <th className="px-6 py-4 text-right">Ops Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredWorklist.map(row => (
                      <tr key={row.request_id} className="hover:bg-slate-50 transition-all group text-[11px]">
                        <td className="px-6 py-4">
                          <p className="font-black text-slate-900 uppercase tracking-tight">{row.request_id}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">Patient: {row.patient_id}</p>
                        </td>
                        <td className="px-4 py-4">
                           <span className="font-black text-slate-700 uppercase">{row.test_type}</span>
                        </td>
                        <td className="px-4 py-4 text-center">
                           <span className={`px-2 py-0.5 text-[8px] font-black uppercase border ${
                             row.priority === 'Emergency' ? 'bg-rose-50 text-rose-600 border-rose-200 animate-pulse' : 
                             row.priority === 'Urgent' ? 'bg-amber-50 text-amber-600 border-amber-200' : 
                             'bg-slate-50 text-slate-400 border-slate-200'
                           }`}>{row.priority}</span>
                        </td>
                        <td className="px-4 py-4">
                           <div className="flex items-center">
                              <div className={`w-1.5 h-1.5 rounded-full mr-2 ${row.status === 'Pending' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{row.status}</span>
                           </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                           {row.status === 'Pending' ? (
                             <button 
                              onClick={() => { setSelectedRequest(row); setShowCollectionModal(true); }}
                              className="px-4 py-1.5 bg-slate-950 text-white text-[9px] font-black uppercase tracking-widest shadow-lg hover:bg-rose-600 transition-all"
                             >
                               Launch Collection
                             </button>
                           ) : (
                             <button 
                              onClick={() => { setActiveTab('results'); }}
                              className="px-4 py-1.5 bg-indigo-50 text-indigo-600 border border-indigo-200 text-[9px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all"
                             >
                               Await Processing
                             </button>
                           )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 p-5 shadow-sm">
               <h3 className="text-[10px] font-black uppercase text-slate-900 tracking-widest mb-6">Laboratory Access Matrix</h3>
               <div className="grid grid-cols-1 gap-2">
                  <button onClick={() => setActiveTab('samples')} className="w-full text-left p-4 border border-slate-100 hover:bg-rose-50 transition-all flex items-center group">
                    <div className="w-8 h-8 bg-rose-50 flex items-center justify-center text-rose-500 mr-4 group-hover:scale-110 transition-transform"><i className="fas fa-vial"></i></div>
                    <span className="text-[10px] font-black uppercase text-slate-600">Sample Tracking Terminal</span>
                  </button>
                  <button onClick={() => setActiveTab('results')} className="w-full text-left p-4 border border-slate-100 hover:bg-indigo-50 transition-all flex items-center group">
                    <div className="w-8 h-8 bg-indigo-50 flex items-center justify-center text-indigo-500 mr-4 group-hover:scale-110 transition-transform"><i className="fas fa-keyboard"></i></div>
                    <span className="text-[10px] font-black uppercase text-slate-600">Manual Result Entry Mode</span>
                  </button>
                  <button onClick={() => setActiveTab('archive')} className="w-full text-left p-4 border border-slate-100 hover:bg-emerald-50 transition-all flex items-center group">
                    <div className="w-8 h-8 bg-emerald-50 flex items-center justify-center text-emerald-600 mr-4 group-hover:scale-110 transition-transform"><i className="fas fa-file-signature"></i></div>
                    <span className="text-[10px] font-black uppercase text-slate-600">Verified Result Archive</span>
                  </button>
               </div>
            </div>

            <div className="bg-white p-6 border border-slate-200 relative overflow-hidden">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-900 mb-4">Analyzer Health Monitor</h3>
               <div className="space-y-4">
                  {[
                    { n: 'HEMA-X1', s: 'ONLINE', h: 98, c: 'text-emerald-500' },
                    { n: 'BIO-CHEM-02', s: 'IDLE', h: 100, c: 'text-blue-500' },
                    { n: 'ELECTRO-LINK', s: 'CALIBRATING', h: 42, c: 'text-amber-500' }
                  ].map(eq => (
                    <div key={eq.n} className="flex flex-col space-y-1">
                       <div className="flex justify-between text-[9px] font-black">
                          <span className="text-slate-400 uppercase">{eq.n}</span>
                          <span className={`${eq.c} uppercase`}>{eq.s}</span>
                       </div>
                       <div className="w-full bg-slate-100 h-1"><div className={`${eq.h < 50 ? 'bg-amber-500' : 'bg-emerald-500'} h-full transition-all`} style={{width: `${eq.h}%`}}></div></div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'samples' && (
        <div className="bg-white border border-slate-200 shadow-2xl overflow-hidden animate-fadeIn">
           <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center px-8">
              <div><h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Sample Lifecycle Ledger</h2><p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Physical assets currently in clinical transit</p></div>
              <button 
                onClick={() => alert("Preparing batch transfer for external reference labs...")}
                className="px-6 py-2 bg-slate-950 text-white text-[9px] font-black uppercase tracking-widest shadow-xl hover:bg-slate-800 transition-all"
              >
                + Batch Transfer Out
              </button>
           </div>
           <table className="w-full text-left">
              <thead className="bg-slate-950 text-[9px] font-black text-white uppercase tracking-[0.2em] border-b border-slate-900">
                 <tr>
                    <th className="px-6 py-4">Sample ID</th>
                    <th className="px-4 py-4">Matrix Type</th>
                    <th className="px-4 py-4">Condition</th>
                    <th className="px-4 py-4">Warehouse Cell</th>
                    <th className="px-4 py-4">Collection Date</th>
                    <th className="px-6 py-4 text-right">Integrity</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                 {samples.map(s => (
                    <tr key={s.sample_id} className="text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition-colors">
                       <td className="px-6 py-4 font-mono text-slate-400">{s.sample_id}</td>
                       <td className="px-4 py-4"><span className="px-2 py-0.5 border border-slate-200 uppercase text-[9px] font-black text-slate-500 bg-slate-50">{s.sample_type}</span></td>
                       <td className="px-4 py-4 uppercase text-emerald-600">{s.sample_condition}</td>
                       <td className="px-4 py-4 uppercase font-black text-slate-900">{s.storage_location}</td>
                       <td className="px-4 py-4 text-slate-400">{new Date(s.collection_date).toLocaleString()}</td>
                       <td className="px-6 py-4 text-right">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 text-[8px] font-black uppercase tracking-widest">VERIFIED_RECEIPT</span>
                       </td>
                    </tr>
                 ))}
                 {samples.length === 0 && (
                   <tr><td colSpan={6} className="p-20 text-center text-slate-300 font-black uppercase tracking-widest opacity-30 italic">Registry Empty</td></tr>
                 )}
              </tbody>
           </table>
        </div>
      )}

      {activeTab === 'results' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {samples.filter(s => s.status !== 'Processed').map(s => (
              <div key={s.sample_id} className="bg-white border-2 border-slate-100 p-6 shadow-md hover:border-indigo-500 transition-all flex flex-col justify-between group">
                <div>
                   <div className="flex justify-between items-start mb-6">
                      <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 group-hover:bg-indigo-600 group-hover:text-white transition-all"><i className="fas fa-flask"></i></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.sample_id}</span>
                   </div>
                   <h4 className="text-sm font-black text-slate-900 uppercase tracking-tighter">Ready for Investigation</h4>
                   <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-tighter">Request Link: {s.request_id} • Matrix: {s.sample_type}</p>
                   <div className="mt-6 p-3 bg-slate-50 border border-slate-100 text-[10px] font-bold text-slate-600 uppercase italic">"Fast-track processing for cardiology cohort detected"</div>
                </div>
                <button 
                  onClick={() => { setSelectedSample(s); setShowResultEntryModal(true); }}
                  className="w-full mt-8 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-indigo-700 transition-all"
                >
                  Enter Analysis Data
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      {showCollectionModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
           <div className="bg-white w-full max-w-xl border border-slate-900 shadow-2xl animate-scaleIn">
              <div className="p-3 bg-slate-950 text-white flex justify-between items-center">
                 <h3 className="text-[10px] font-black uppercase tracking-widest">Sample Collection Protocol: {selectedRequest.request_id}</h3>
                 <button onClick={() => setShowCollectionModal(false)} className="w-8 h-8 hover:bg-slate-800 transition-colors"><i className="fas fa-times"></i></button>
              </div>
              <form onSubmit={handleCollectSample} className="p-8 space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Sample Identification (Auto)</label>
                       <input disabled className="w-full bg-slate-100 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase" value={`SMP-${Date.now().toString().slice(-4)}`} />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Investigation Scope</label>
                       <input disabled className="w-full bg-slate-100 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase" value={selectedRequest.test_type} />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Primary Matrix Type</label>
                       <select className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase outline-none focus:bg-white"><option>Blood</option><option>Urine</option><option>Tissue</option></select>
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Collection Quality</label>
                       <select className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase outline-none focus:bg-white"><option>Good</option><option>Moderate</option><option>Stat Warning</option></select>
                    </div>
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Warehouse / Cell Mapping</label>
                    <input required className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase outline-none focus:bg-white" placeholder="ENTER STORAGE RACK ID (E.G. REFRIG-01-A)" />
                 </div>
                 <div className="p-4 bg-rose-50 border border-dashed border-rose-200 text-[9px] font-black text-rose-500 uppercase text-center tracking-[0.2em]">
                    LIMS ALERT: Scan tube barcode after physical collection to associate trace ID.
                 </div>
                 <div className="flex space-x-2 pt-4">
                    <button type="button" onClick={() => setShowCollectionModal(false)} className="flex-1 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all">Abort Collection</button>
                    <button type="submit" className="flex-1 py-3 bg-rose-600 text-white text-[10px] font-black uppercase shadow-xl hover:bg-rose-700 transition-all border border-rose-500 tracking-[0.2em]">Verify & Commit Sample</button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {showResultEntryModal && selectedSample && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
           <div className="bg-white w-full max-w-4xl border border-slate-900 shadow-2xl flex flex-col animate-scaleIn overflow-hidden h-[90vh]">
              <div className="p-4 bg-indigo-950 text-white flex justify-between items-center shrink-0">
                 <div className="flex items-center space-x-4">
                    <i className="fas fa-microscope text-xl text-indigo-400"></i>
                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em]">Analytical Multi-System Grid: REQ-{selectedSample.request_id}</h3>
                 </div>
                 <button onClick={() => setShowResultEntryModal(false)} className="w-8 h-8 hover:bg-indigo-800 transition-colors"><i className="fas fa-times"></i></button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-0 bg-slate-50">
                 <div className="p-8 grid grid-cols-1 gap-8 max-w-3xl mx-auto">
                    <div className="bg-white p-6 border border-slate-200 shadow-sm space-y-6">
                       <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                          <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em]">Technical Investigation Parameters</h4>
                          <span className="px-2 py-0.5 bg-slate-950 text-white text-[8px] font-black uppercase tracking-widest">HL7_SYNC: ONLINE</span>
                       </div>
                       
                       <div className="space-y-4">
                          {entryParameters.map((param, idx) => (
                            <div key={idx} className="grid grid-cols-12 gap-4 items-center">
                               <div className="col-span-5">
                                  <p className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{param.name}</p>
                                  <p className="text-[8px] font-bold text-slate-400 uppercase">REF_RANGE: {param.reference_range} {param.unit}</p>
                               </div>
                               <div className="col-span-4 relative">
                                  <input 
                                    className="w-full bg-slate-50 border border-slate-200 px-4 py-2 text-xs font-black focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all outline-none" 
                                    placeholder="--" 
                                    onChange={e => {
                                      const newParams = [...entryParameters];
                                      newParams[idx].value = e.target.value;
                                      setEntryParameters(newParams);
                                    }}
                                  />
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-300 uppercase">{param.unit}</span>
                               </div>
                               <div className="col-span-3 text-right">
                                  <div className="flex justify-end space-x-2">
                                     <button className="w-8 h-8 flex items-center justify-center bg-white border border-slate-100 text-slate-200 hover:text-rose-500 transition-all"><i className="fas fa-exclamation-triangle"></i></button>
                                     <button className="w-8 h-8 flex items-center justify-center bg-white border border-slate-100 text-slate-200 hover:text-emerald-500 transition-all"><i className="fas fa-check-circle"></i></button>
                                  </div>
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>

                    <div className="bg-slate-900 p-6 text-white border-l-8 border-indigo-500 shadow-xl">
                       <h4 className="text-[9px] font-black uppercase text-indigo-400 tracking-widest mb-4">Clinical Observations & Comments</h4>
                       <textarea rows={4} className="w-full bg-white/5 border border-white/10 p-4 text-xs font-bold focus:bg-white/10 outline-none transition-all resize-none" placeholder="ENTER CLINICAL CORRELATION NOTES..."></textarea>
                    </div>
                 </div>
              </div>

              <div className="p-6 bg-white border-t border-slate-200 flex justify-between items-center shrink-0">
                 <div className="flex items-center space-x-4">
                    <span className="text-[9px] font-black text-slate-400 uppercase">Input Integrity:</span>
                    <div className="flex space-x-1">
                       <div className="w-2 h-2 bg-emerald-500"></div>
                       <div className="w-2 h-2 bg-emerald-500"></div>
                       <div className="w-2 h-2 bg-slate-200"></div>
                    </div>
                 </div>
                 <div className="flex space-x-2">
                    <button onClick={() => setShowResultEntryModal(false)} className="px-6 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all">Abort Entry</button>
                    <button 
                      onClick={handleCommitResults}
                      className="px-12 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase shadow-xl hover:bg-indigo-700 transition-all tracking-[0.3em] border border-indigo-500"
                    >
                      Commit & Authorize Results
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default LaboratoryModule;
