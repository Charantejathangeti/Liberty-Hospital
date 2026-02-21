
import React, { useState, useMemo, useRef, useEffect } from 'react';
// Removed unused Admission import
import { Role, Patient } from '../types.ts';
import { db } from '../services/dbService.ts';

const SECTIONS = [
  { id: 'identification', name: 'Identification', icon: 'fa-id-card' },
  { id: 'personal', name: 'Personal Details', icon: 'fa-user' },
  { id: 'contact', name: 'Contact & Address', icon: 'fa-map-marker-alt' },
  { id: 'emergency', name: 'Emergency Contact', icon: 'fa-first-aid' },
  { id: 'guardian', name: 'Guardian/Attendant', icon: 'fa-user-friends' },
  { id: 'demographic', name: 'Demographics', icon: 'fa-users' },
  { id: 'insurance', name: 'Insurance/TPA', icon: 'fa-shield-alt' },
  { id: 'referral', name: 'Referral/Visit', icon: 'fa-hospital' },
  { id: 'history', name: 'Medical History', icon: 'fa-file-medical' },
  { id: 'health', name: 'Current Health', icon: 'fa-heartbeat' },
  { id: 'meds', name: 'Meds & Allergies', icon: 'fa-pills' },
  { id: 'lifestyle', name: 'Lifestyle', icon: 'fa-running' },
  { id: 'female', name: 'Female Specific', icon: 'fa-venus' },
  { id: 'consent', name: 'Consent & Legal', icon: 'fa-file-contract' },
];

const DIAGNOSES_OPTIONS = [
  "Diabetes", "Hypertension", "Asthma", "Heart Disease", 
  "Kidney Disease", "Thyroid Issues", "Cancer", "Epilepsy", 
  "Psychiatric Illness", "Tuberculosis"
];

const PatientManagement: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  const [patients, setPatients] = useState<Patient[]>(db.getPatients());
  const [activeModal, setActiveModal] = useState<'register' | 'admit' | 'history' | null>(null);
  const [activeFormSection, setActiveFormSection] = useState('identification');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  
  // Registration Form State
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isPermanentSame, setIsPermanentSame] = useState(true);
  const [dob, setDob] = useState('');
  const [calculatedAge, setCalculatedAge] = useState(0);
  const [gender, setGender] = useState('Male');
  const [painPresence, setPainPresence] = useState(false);
  const [selectedDiagnoses, setSelectedDiagnoses] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (dob) {
      setCalculatedAge(db.calculateAge(dob));
    }
  }, [dob]);

  const canRegister = [Role.SUPER_ADMIN, Role.ADMIN].includes(activeRole);
  const canAdmit = [Role.SUPER_ADMIN, Role.ADMIN, Role.DOCTOR].includes(activeRole);

  const processedPatients = useMemo(() => {
    return patients.filter(p => {
      const matchesStatus = filterStatus === 'All' || p.status === filterStatus;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || `${p.name} ${p.patient_id} ${p.contact}`.toLowerCase().includes(q);
      return matchesStatus && matchSearch;
    });
  }, [patients, filterStatus, searchQuery]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File exceeds 2MB limit.");
        return;
      }
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        alert("Only JPG/PNG supported.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const toggleDiagnosis = (diag: string) => {
    setSelectedDiagnoses(prev => 
      prev.includes(diag) ? prev.filter(d => d !== diag) : [...prev, diag]
    );
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(formRef.current!);
    const firstName = fd.get('first_name') as string;
    const lastName = fd.get('last_name') as string;
    
    const newPatient: Patient = {
      patient_id: `P-${1000 + patients.length + 1}`,
      registration_date: new Date().toISOString(),
      visit_type: fd.get('visit_type') as any || 'New',
      department: fd.get('department') as string,
      title: fd.get('title') as string,
      first_name: firstName,
      middle_name: fd.get('middle_name') as string,
      last_name: lastName,
      name: `${firstName} ${lastName}`,
      dob: dob,
      age: calculatedAge,
      gender: gender,
      marital_status: fd.get('marital') as string,
      nationality: fd.get('nationality') as string || 'Indian',
      blood_group: fd.get('blood') as string,
      id_type: fd.get('id_type') as string,
      id_number: fd.get('id_number') as string,
      photo_url: photoPreview || undefined,
      contact: fd.get('contact') as string,
      alternate_phone: fd.get('alt_contact') as string,
      email: fd.get('email') as string,
      communication_preference: fd.get('comm_pref') as any || 'Phone',
      present_address: fd.get('present_address') as string,
      permanent_address: isPermanentSame ? (fd.get('present_address') as string) : (fd.get('permanent_address') as string),
      is_permanent_same_as_present: isPermanentSame,
      emergency_name: fd.get('e_name') as string,
      emergency_relationship: fd.get('e_relation') as string,
      emergency_phone: fd.get('e_phone') as string,
      emergency_permission: fd.get('e_permission') === 'on',
      // Social/Demographic
      education: fd.get('education') as string,
      occupation: fd.get('occupation') as string,
      employer: fd.get('employer') as string,
      income_range: fd.get('income_range') as string,
      religion: fd.get('religion') as string,
      mother_tongue: fd.get('mother_tongue') as string,
      smoking_status: fd.get('smoking') as any || 'Never',
      alcohol_use: fd.get('alcohol') as any || 'Never',
      // Insurance
      payment_type: fd.get('payment_type') as any || 'Self-pay',
      insurance_provider: fd.get('insurance_provider') as string,
      policy_number: fd.get('policy_number') as string,
      govt_scheme_name: fd.get('govt_scheme') as string,
      // Referral
      referred_by: fd.get('referred_by') as string || 'Self',
      chief_complaint: fd.get('chief_complaint') as string,
      illness_duration: fd.get('illness_duration') as string,
      // Medical
      existing_diagnoses: selectedDiagnoses,
      pain_presence: painPresence,
      // Consent
      consent_treatment: fd.get('consent_treatment') === 'on',
      consent_data_share: fd.get('consent_data') === 'on',
      consent_reminders: fd.get('consent_remind') === 'on',
      consent_anonymized_data: fd.get('consent_anonymized') === 'on',
      acknowledge_privacy: fd.get('ack_privacy') === 'on',
      status: 'Registered'
    };
    
    db.addPatient(newPatient);
    setPatients(db.getPatients());
    setActiveModal(null);
  };

  const renderFormContent = () => {
    switch (activeFormSection) {
      case 'identification':
        return (
          <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-rose-500">Patient ID (Auto)</label>
                <input 
                  readOnly 
                  value={`P-${1000 + patients.length + 1}`} 
                  className="w-full bg-slate-100 border border-slate-200 px-3 py-2 text-xs font-mono font-black text-rose-600 outline-none" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Visit Type</label>
                <select name="visit_type" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                  <option>New</option><option>Follow-up</option><option>Emergency</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Department / Specialty</label>
                <input name="department" placeholder="e.g. Cardiology" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
            </div>
            <div className="p-4 border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 bg-white border border-slate-200 flex items-center justify-center overflow-hidden cursor-pointer hover:border-rose-400 transition-colors"
              >
                {photoPreview ? <img src={photoPreview} className="w-full h-full object-cover" /> : <i className="fas fa-camera text-slate-200 text-2xl"></i>}
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept=".jpg,.jpeg,.png" onChange={handlePhotoUpload} />
              <p className="text-[9px] font-bold text-slate-400 uppercase mt-2">Upload Profile Photo (Max 2MB)</p>
            </div>
          </div>
        );
      case 'personal':
        return (
          <div className="grid grid-cols-2 gap-4 animate-fadeIn">
            <div className="col-span-1 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Title</label>
              <select name="title" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Mr</option><option>Ms</option><option>Mrs</option><option>Dr</option><option>Master</option><option>Baby</option><option>Others</option>
              </select>
            </div>
            <div className="col-span-1 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Blood Group</label>
              <select name="blood" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>O +ve</option><option>O -ve</option><option>A +ve</option><option>A -ve</option><option>B +ve</option><option>B -ve</option><option>AB +ve</option><option>AB -ve</option>
              </select>
            </div>
            <div className="col-span-2 grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">First Name *</label>
                <input name="first_name" required className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Middle Name</label>
                <input name="middle_name" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Last Name *</label>
                <input name="last_name" required className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
            </div>
            <div className="col-span-1 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Date of Birth *</label>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} required className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="col-span-1 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Calculated Age</label>
              <input disabled value={calculatedAge} className="w-full bg-slate-100 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="col-span-1 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Gender</label>
              <select name="gender" value={gender} onChange={(e) => setGender(e.target.value)} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div className="col-span-1 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Marital Status</label>
              <select name="marital" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option><option>Other</option>
              </select>
            </div>
            <div className="col-span-1 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">ID Type</label>
              <select name="id_type" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Aadhaar</option><option>Passport</option><option>Driving License</option><option>Voter ID</option><option>Other</option>
              </select>
            </div>
            <div className="col-span-1 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">ID Number *</label>
              <input name="id_number" required className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
          </div>
        );
      case 'contact':
        return (
          <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Primary Mobile *</label>
                <input name="contact" required placeholder="+91 XXXXX XXXXX" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Alternate Phone</label>
                <input name="alt_contact" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Email Address</label>
                <input name="email" type="email" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Communication Pref</label>
                <select name="comm_pref" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                  <option>Phone</option><option>SMS</option><option>WhatsApp</option><option>Email</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Present Address (Door, Street, Area, City, Pin)</label>
              <textarea name="present_address" required rows={2} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold resize-none" />
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" checked={isPermanentSame} onChange={(e) => setIsPermanentSame(e.target.checked)} className="w-4 h-4 accent-rose-600" />
              <label className="text-[10px] font-bold text-slate-600 uppercase">Permanent address same as present?</label>
            </div>
            {!isPermanentSame && (
              <div className="space-y-1 animate-slideDown">
                <label className="text-[10px] font-black uppercase text-slate-400">Permanent Address</label>
                <textarea name="permanent_address" rows={2} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold resize-none" />
              </div>
            )}
          </div>
        );
      case 'emergency':
        return (
          <div className="grid grid-cols-2 gap-4 animate-fadeIn">
            <div className="col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Emergency Contact Name *</label>
              <input name="e_name" required className="w-full bg-rose-50 border border-rose-100 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Relationship *</label>
              <input name="e_relation" required className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Mobile Number *</label>
              <input name="e_phone" required className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Address (Optional)</label>
              <textarea name="e_address" rows={2} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold resize-none" />
            </div>
            <div className="col-span-2 flex items-center space-x-2 p-2 bg-slate-900 text-white">
              <input type="checkbox" name="e_permission" className="w-4 h-4 accent-rose-500" />
              <label className="text-[9px] font-black uppercase tracking-tight">Permission to discuss medical info with this contact</label>
            </div>
          </div>
        );
      case 'guardian':
        return (
          <div className="grid grid-cols-2 gap-4 animate-fadeIn">
            <div className="col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Guardian Name</label>
              <input name="guardian_name" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Relationship</label>
              <select name="guardian_relation" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Parent</option><option>Spouse</option><option>Child</option><option>Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Mobile Number</label>
              <input name="guardian_phone" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Govt ID Info (Optional)</label>
              <input name="guardian_id" placeholder="ID Type & Number" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
          </div>
        );
      case 'demographic':
        return (
          <div className="grid grid-cols-2 gap-4 animate-fadeIn">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Education Level</label>
              <input name="education" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Occupation</label>
              <input name="occupation" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Employer / Org Name</label>
              <input name="employer" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Religion</label>
              <input name="religion" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Mother Tongue</label>
              <input name="mother_tongue" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Smoking Status</label>
              <select name="smoking" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Never</option><option>Former</option><option>Current</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Alcohol Use</label>
              <select name="alcohol" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Never</option><option>Occasionally</option><option>Regularly</option>
              </select>
            </div>
          </div>
        );
      case 'insurance':
        return (
          <div className="space-y-4 animate-fadeIn">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Payment Type</label>
              <select name="payment_type" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Self-pay</option><option>Insurance</option><option>Corporate</option><option>Government scheme</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Ins/TPA Provider</label>
                <input name="insurance_provider" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Policy / Card Number</label>
                <input name="policy_number" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Govt Scheme Name (e.g. Aarogyasri)</label>
                <input name="govt_scheme" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
            </div>
          </div>
        );
      case 'referral':
        return (
          <div className="grid grid-cols-2 gap-4 animate-fadeIn">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Referred By</label>
              <select name="referred_by" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Self</option><option>Doctor</option><option>Hospital</option><option>Employer</option><option>Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Referring Dr Name</label>
              <input name="referring_doctor" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Reason for Visit / Chief Complaint</label>
              <textarea name="chief_complaint" rows={2} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold resize-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Preferred Doctor (Optional)</label>
              <input name="pref_doctor" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Pref Appointment Time</label>
              <input type="datetime-local" name="pref_appt" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
          </div>
        );
      case 'history':
        return (
          <div className="space-y-4 animate-fadeIn">
            <label className="text-[10px] font-black uppercase text-slate-400 block">Existing Diagnoses</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DIAGNOSES_OPTIONS.map(diag => (
                <button
                  key={diag}
                  type="button"
                  onClick={() => toggleDiagnosis(diag)}
                  className={`px-2 py-2 text-[9px] font-bold uppercase border transition-all ${
                    selectedDiagnoses.includes(diag) ? 'bg-slate-900 text-white border-black' : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  {diag}
                </button>
              ))}
            </div>
            <div className="space-y-1 pt-4">
              <label className="text-[10px] font-black uppercase text-slate-400">Past Surgeries / Procedures</label>
              <textarea name="surgeries" rows={2} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold resize-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Family History of Illnesses</label>
              <textarea name="family_history" rows={2} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold resize-none" />
            </div>
          </div>
        );
      case 'health':
        return (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex items-center space-x-3 p-3 bg-slate-50 border border-slate-100">
              <input 
                type="checkbox" 
                checked={painPresence} 
                onChange={(e) => setPainPresence(e.target.checked)} 
                className="w-4 h-4 accent-rose-600"
              />
              <label className="text-[10px] font-black uppercase text-slate-700">Pain Presence Detected?</label>
            </div>
            {painPresence && (
              <div className="grid grid-cols-2 gap-4 animate-slideDown p-4 bg-rose-50 border border-rose-100">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-rose-400">Pain Location</label>
                  <input name="pain_location" className="w-full bg-white border border-rose-100 px-3 py-2 text-xs font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-rose-400">Side</label>
                  <select name="pain_side" className="w-full bg-white border border-rose-100 px-3 py-2 text-xs font-bold">
                    <option>Left</option><option>Right</option><option>Both</option>
                  </select>
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-[9px] font-black uppercase text-rose-400">Characteristics (Dull, Sharp, Burning, etc)</label>
                  <input name="pain_char" className="w-full bg-white border border-rose-100 px-3 py-2 text-xs font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-rose-400">Severity (0-10)</label>
                  <input type="number" min="0" max="10" name="pain_severity" className="w-full bg-white border border-rose-100 px-3 py-2 text-xs font-bold" />
                </div>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Recent Injury / Accident Details</label>
              <textarea name="recent_injury" rows={2} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold resize-none" />
            </div>
          </div>
        );
      case 'meds':
        return (
          <div className="grid grid-cols-1 gap-4 animate-fadeIn">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Current Medications (Name, Dose, Freq)</label>
              <textarea name="current_meds" rows={2} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 text-rose-500">Drug Allergies</label>
                <input name="drug_allergies" className="w-full bg-rose-50 border border-rose-100 px-3 py-2 text-xs font-bold" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Food Allergies</label>
                <input name="food_allergies" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Other Allergies (Latex, Dye, etc)</label>
              <input name="other_allergies" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
          </div>
        );
      case 'lifestyle':
        return (
          <div className="grid grid-cols-2 gap-4 animate-fadeIn">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Activity Level</label>
              <select name="activity" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Sedentary</option><option>Moderate</option><option>Active</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Diet</label>
              <select name="diet" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Vegetarian</option><option>Non-vegetarian</option><option>Vegan</option><option>Other</option>
              </select>
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Recent Travel History</label>
              <input name="travel" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
          </div>
        );
      case 'female':
        return (
          <div className="grid grid-cols-2 gap-4 animate-fadeIn">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Pregnancy Status</label>
              <select name="pregnancy_status" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold">
                <option>Not Pregnant</option><option>Pregnant</option><option>Unsure</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Weeks of Gestation</label>
              <input name="gestation" type="number" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">LMP (Last Period)</label>
              <input name="lmp" type="date" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400">Obstetric History (G/P/A)</label>
              <input name="gpa" placeholder="e.g. G2 P1 A0" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold" />
            </div>
          </div>
        );
      case 'consent':
        return (
          <div className="space-y-6 animate-fadeIn">
            <div className="p-4 bg-slate-900 text-white space-y-4">
              <div className="flex items-start space-x-3">
                <input type="checkbox" name="consent_treatment" required className="mt-1 w-4 h-4 accent-emerald-500" />
                <label className="text-[10px] font-bold leading-relaxed opacity-80 uppercase tracking-tight">
                  I hereby consent to examination and treatment by Liberty Heart Hospital staff. *
                </label>
              </div>
              <div className="flex items-start space-x-3">
                <input type="checkbox" name="consent_data" className="mt-1 w-4 h-4 accent-emerald-500" />
                <label className="text-[10px] font-bold leading-relaxed opacity-80 uppercase tracking-tight">
                  Consent to share information with other healthcare providers when needed for continued care.
                </label>
              </div>
              <div className="flex items-start space-x-3">
                <input type="checkbox" name="consent_remind" className="mt-1 w-4 h-4 accent-emerald-500" />
                <label className="text-[10px] font-bold leading-relaxed opacity-80 uppercase tracking-tight">
                  Consent for appointment reminders via SMS/WhatsApp/Email.
                </label>
              </div>
              <div className="flex items-start space-x-3">
                <input type="checkbox" name="consent_anonymized" className="mt-1 w-4 h-4 accent-emerald-500" />
                <label className="text-[10px] font-bold leading-relaxed opacity-80 uppercase tracking-tight">
                  Consent for anonymized data usage for quality improvement/teaching.
                </label>
              </div>
              <div className="flex items-start space-x-3">
                <input type="checkbox" name="ack_privacy" required className="mt-1 w-4 h-4 accent-emerald-500" />
                <label className="text-[10px] font-bold leading-relaxed opacity-80 uppercase tracking-tight">
                  Acknowledgment of privacy policy and financial responsibility declaration. *
                </label>
              </div>
            </div>
            <div className="p-4 border-2 border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-slate-400">Electronic Signature:</span>
              <span className="text-[10px] font-black uppercase text-emerald-500 flex items-center">
                <i className="fas fa-check-double mr-2"></i> SYSTEM_VERIFIED
              </span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div>
          <h1 className="text-sm font-black text-slate-900 uppercase tracking-widest">Master Patient Index</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Clinical Case Records v4.5 (Enterprise Edition)</p>
        </div>
        <div className="flex space-x-2">
          {canRegister && (
            <button 
              onClick={() => { setActiveModal('register'); setActiveFormSection('identification'); setPhotoPreview(null); setSelectedDiagnoses([]); }}
              className="px-3 py-1.5 bg-rose-600 text-white text-[10px] font-black uppercase tracking-widest rounded-none hover:bg-rose-700 shadow-xl"
            >
              + Enroll New Case
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-2 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="relative w-72">
            <i className="fas fa-search absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 text-[10px]"></i>
            <input 
              type="text" 
              placeholder="Fuzzy Search Case Records..."
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 text-[10px] font-bold outline-none focus:border-rose-400 rounded-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex space-x-1">
            {['All', 'In-Patient', 'Registered', 'Discharged'].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest transition-all border ${
                  filterStatus === s ? 'bg-slate-900 text-white border-black shadow-md' : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[9px] font-black uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">Case Profile</th>
                <th className="px-4 py-3">Clinical Status</th>
                <th className="px-4 py-3">Communication Matrix</th>
                <th className="px-4 py-3">Financial Unit</th>
                <th className="px-4 py-3 text-right">Ops Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedPatients.map(p => (
                <tr key={p.patient_id} className="hover:bg-slate-50/80 transition-all text-xs border-l-2 border-l-transparent hover:border-l-rose-500">
                  <td className="px-4 py-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 border border-slate-200 bg-white flex items-center justify-center font-black text-slate-400 text-[10px] rounded-none overflow-hidden grayscale hover:grayscale-0 transition-all">
                        {p.photo_url ? <img src={p.photo_url} className="w-full h-full object-cover" /> : <i className="fas fa-user-circle"></i>}
                      </div>
                      <div>
                        <div className="font-black text-slate-900 uppercase tracking-tight text-[11px]">{p.name}</div>
                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                          ID: <span className="text-rose-600 font-mono">{p.patient_id}</span> • {p.gender} • AGE {p.age}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <span className={`px-2 py-0.5 border text-[8px] font-black uppercase tracking-widest rounded-none ${
                      p.status === 'In-Patient' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-[10px]">
                    <div className="font-bold text-slate-700">{p.contact}</div>
                    <div className="text-slate-400 truncate max-w-[120px] uppercase font-bold">{p.communication_preference}</div>
                  </td>
                  <td className="px-4 py-2 text-[10px] font-bold text-slate-600">
                    <div className="flex flex-col">
                      <span className="uppercase">{p.payment_type}</span>
                      <span className="text-[8px] text-slate-400 uppercase">{p.insurance_provider || 'Direct Settlement'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end space-x-1">
                      {p.status === 'Registered' && canAdmit && (
                        <button 
                          onClick={() => { setSelectedPatient(p); setActiveModal('admit'); }}
                          className="px-2 py-1 bg-indigo-600 text-white text-[9px] font-black uppercase rounded-none shadow-md"
                        >
                          Admit
                        </button>
                      )}
                      <button 
                        onClick={() => { setSelectedPatient(p); setActiveModal('history'); }}
                        className="w-7 h-7 flex items-center justify-center border border-slate-200 text-slate-400 hover:text-indigo-600 rounded-none bg-white"
                      >
                        <i className="fas fa-file-medical text-[10px]"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {activeModal === 'register' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="bg-white w-full max-w-6xl border border-slate-400 shadow-2xl flex flex-col h-[90vh] rounded-none overflow-hidden animate-scaleIn">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center space-x-3">
                <i className="fas fa-file-medical text-rose-500"></i>
                <h2 className="text-[11px] font-black uppercase tracking-[0.3em]">Comprehensive Patient Enrollment Protocol</h2>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-8 h-8 flex items-center justify-center hover:bg-slate-800 transition-colors"><i className="fas fa-times"></i></button>
            </div>
            
            <div className="flex flex-1 min-h-0">
              <aside className="w-56 bg-slate-50 border-r border-slate-200 overflow-y-auto scrollbar-thin flex flex-col py-2">
                {SECTIONS.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setActiveFormSection(s.id)}
                    className={`flex items-center space-x-3 px-4 py-2.5 transition-all group ${activeFormSection === s.id ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-500'}`}
                  >
                    <i className={`fas ${s.icon} w-4 text-center text-[10px] ${activeFormSection === s.id ? 'text-rose-500' : 'text-slate-300'}`}></i>
                    <span className="text-[9px] font-black uppercase tracking-widest">{s.name}</span>
                  </button>
                ))}
              </aside>
              
              <main className="flex-1 overflow-y-auto p-8 scrollbar-thin bg-white">
                <form ref={formRef} onSubmit={handleRegister} id="patientRegForm">
                  <div className="max-w-3xl mx-auto">
                    <div className="mb-8 border-b border-slate-100 pb-2 flex justify-between items-end">
                      <h3 className="text-[12px] font-black uppercase text-slate-900 tracking-[0.2em]">Section: {SECTIONS.find(s => s.id === activeFormSection)?.name}</h3>
                      <span className="text-[10px] font-bold text-slate-300 uppercase">SYS_INDEX_MOD_0{SECTIONS.findIndex(s => s.id === activeFormSection) + 1}</span>
                    </div>
                    {renderFormContent()}
                  </div>
                </form>
              </main>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center px-8">
              <div className="flex items-center space-x-4">
                 <div className="flex space-x-1">
                   {SECTIONS.map(s => (
                     <div key={s.id} className={`w-2 h-2 ${activeFormSection === s.id ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'bg-slate-200'}`}></div>
                   ))}
                 </div>
                 <span className="text-[9px] font-black text-slate-400 uppercase">Input Sequence Progress</span>
              </div>
              <div className="flex space-x-2">
                <button type="button" onClick={() => setActiveModal(null)} className="px-6 py-2 bg-white border border-slate-200 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:bg-slate-100">Abort</button>
                <button 
                  form="patientRegForm" 
                  type="submit" 
                  className="px-10 py-2.5 bg-slate-950 text-white font-black uppercase text-[10px] tracking-[0.3em] hover:bg-slate-800 shadow-xl border border-black"
                >
                  Finalize Case Enrollment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'admit' && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="bg-white w-full max-w-lg border border-slate-400 shadow-2xl animate-scaleIn">
            <div className="p-3 bg-indigo-900 text-white flex justify-between items-center">
              <h3 className="text-[10px] font-black uppercase tracking-widest">In-Patient Admission Protocol</h3>
              <button onClick={() => setActiveModal(null)} className="w-8 h-8"><i className="fas fa-times"></i></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="flex items-center space-x-4 p-4 bg-slate-50 border border-slate-100">
                <div className="w-12 h-12 border border-slate-200 overflow-hidden">
                  {selectedPatient.photo_url ? <img src={selectedPatient.photo_url} className="w-full h-full object-cover" /> : <i className="fas fa-user text-2xl"></i>}
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-slate-900">{selectedPatient.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {selectedPatient.patient_id}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Ward / Unit Allocation</label>
                  <select className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase">
                    <option>ICU-A</option><option>ICU-B</option><option>WARD-4A</option><option>WARD-4B</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Bed Selection</label>
                  <select className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase">
                    <option>BED-01</option><option>BED-02</option><option>BED-03</option>
                  </select>
                </div>
              </div>
              <div className="flex space-x-2 pt-4">
                <button onClick={() => setActiveModal(null)} className="flex-1 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase">Cancel</button>
                <button 
                  onClick={() => {
                    db.updateBed('ICU-A-01', { status: 'Occupied', patient_id: selectedPatient.patient_id });
                    // Update patient status in mock DB
                    const p = db.getPatients().find(p => p.patient_id === selectedPatient.patient_id);
                    if (p) p.status = 'In-Patient';
                    setPatients(db.getPatients());
                    setActiveModal(null);
                    alert("Patient admitted successfully.");
                  }}
                  className="flex-1 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase shadow-xl"
                >
                  Confirm Admission
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'history' && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="bg-white w-full max-w-4xl border border-slate-400 shadow-2xl animate-scaleIn flex flex-col h-[80vh]">
            <div className="p-3 bg-slate-900 text-white flex justify-between items-center">
              <h3 className="text-[10px] font-black uppercase tracking-widest">Clinical History Archive: {selectedPatient.name}</h3>
              <button onClick={() => setActiveModal(null)} className="w-8 h-8"><i className="fas fa-times"></i></button>
            </div>
            <div className="p-8 overflow-y-auto flex-1 bg-slate-50">
               <div className="space-y-6">
                  <div className="bg-white p-6 border border-slate-200 shadow-sm">
                    <h4 className="text-[11px] font-black uppercase text-rose-500 mb-4 border-b pb-2">Case Summary</h4>
                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase">Chief Complaint</p>
                        <p className="text-xs font-bold text-slate-700 mt-1">{selectedPatient.chief_complaint}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase">Existing Diagnoses</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedPatient.existing_diagnoses.map(d => (
                            <span key={d} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[8px] font-black uppercase border border-slate-200">{d}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white p-6 border border-slate-200 shadow-sm">
                    <h4 className="text-[11px] font-black uppercase text-indigo-500 mb-4 border-b pb-2">Consultation Logs</h4>
                    <div className="space-y-4">
                      {db.getConsultations(selectedPatient.patient_id).map(c => (
                        <div key={c.id} className="p-4 bg-slate-50 border border-slate-100">
                           <div className="flex justify-between items-start mb-2">
                              <p className="text-[10px] font-black text-slate-900 uppercase">{new Date(c.date).toLocaleDateString()}</p>
                              <span className="text-[8px] font-black text-slate-400 uppercase">DR. SATYAVATHI</span>
                           </div>
                           <p className="text-[11px] font-bold text-slate-600 italic">"{c.diagnosis}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientManagement;
