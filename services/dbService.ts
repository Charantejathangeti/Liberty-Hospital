
import { Patient, Role, Bed, NursingLog, PatientAssignment, Consultation, Prescription, LabRequest, LabSample, LabTestResult, LabReport, InventoryItem, MedicationAdministered, PharmacyBill, VendorSupply, AuditLog, StaffProfile, LeaveRequest } from '../types.ts';

const calculateAge = (dob: string): number => {
  if (!dob) return 0;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const MOCK_PATIENTS: Patient[] = [
  {
    patient_id: "P-1001",
    registration_date: "2023-10-01T10:30:00Z",
    visit_type: 'New',
    department: 'Cardiology',
    title: 'Ms',
    first_name: 'Anusha',
    last_name: 'Reddy',
    name: 'Anusha Reddy',
    dob: "1992-05-15",
    age: calculateAge("1992-05-15"),
    gender: "Female",
    marital_status: "Single",
    blood_group: "O +ve",
    nationality: "Indian",
    id_type: "Aadhaar",
    id_number: "XXXX-XXXX-1234",
    contact: "+91 98480 12345",
    email: "anusha.reddy@example.com",
    communication_preference: 'WhatsApp',
    present_address: "Plot 42, Jubilee Hills, Hyderabad, TS",
    permanent_address: "Plot 42, Jubilee Hills, Hyderabad, TS",
    is_permanent_same_as_present: true,
    emergency_name: "Ramesh Reddy",
    emergency_relationship: "Father",
    emergency_phone: "+91 98480 54321",
    emergency_permission: true,
    smoking_status: 'Never',
    alcohol_use: 'Occasionally',
    payment_type: 'Insurance',
    insurance_provider: "Star Health",
    policy_number: "POL-778899",
    referred_by: 'Self-Referral',
    existing_diagnoses: ["Hypertension"],
    consent_treatment: true,
    consent_data_share: true,
    consent_reminders: true,
    consent_anonymized_data: true,
    acknowledge_privacy: true,
    status: 'In-Patient',
    chief_complaint: 'Mild chest pain and palpitations',
    pain_presence: true,
    photo_url: "https://picsum.photos/seed/P1001/200/200"
  },
  {
    patient_id: "P-1002",
    registration_date: "2023-11-15T14:20:00Z",
    visit_type: 'Follow-up',
    department: 'General Medicine',
    title: 'Mr',
    first_name: 'Mohan',
    last_name: 'Rao',
    name: 'Mohan Rao',
    dob: "1975-11-22",
    age: calculateAge("1975-11-22"),
    gender: "Male",
    marital_status: "Married",
    blood_group: "A +ve",
    nationality: "Indian",
    id_type: "PAN Card",
    id_number: "ABCDE1234F",
    contact: "+91 98480 67890",
    email: "mohan.rao@example.com",
    communication_preference: 'Phone',
    present_address: "Door 4-12, MG Road, Vijayawada, AP",
    permanent_address: "Door 4-12, MG Road, Vijayawada, AP",
    is_permanent_same_as_present: true,
    emergency_name: "Latha Rao",
    emergency_relationship: "Spouse",
    emergency_phone: "+91 98480 09876",
    emergency_permission: true,
    smoking_status: 'Former',
    alcohol_use: 'Never',
    payment_type: 'Self-pay',
    referred_by: 'Direct Walk-in',
    existing_diagnoses: [],
    consent_treatment: true,
    consent_data_share: true,
    consent_reminders: true,
    consent_anonymized_data: true,
    acknowledge_privacy: true,
    status: 'Registered',
    chief_complaint: 'Regular checkup',
    pain_presence: false,
    photo_url: "https://picsum.photos/seed/P1002/200/200"
  }
];

const MOCK_CONSULTATIONS: Consultation[] = [
  {
    id: "C-1",
    patient_id: "P-1001",
    doctor_id: "S-5002",
    date: new Date().toISOString(),
    vitals: { bp: "130/85", heart_rate: "82", temp: "98.4", spo2: "98", respiration_rate: "18", pain_score: "2" },
    symptoms: "Occasional chest tightness",
    diagnosis: "Early onset Hypertension",
    plan: "Start Atorvastatin, low sodium diet"
  }
];

const MOCK_PRESCRIPTIONS: Prescription[] = [
  {
    id: "RX-2001",
    patient_id: "P-1001",
    consultation_id: "C-1",
    doctor_id: "S-5002",
    date: new Date().toISOString(),
    items: [{ drug: "Atorvastatin", dosage: "20mg", frequency: "HS", duration: "30", route: "Oral" }],
    status: 'Pending'
  }
];

const MOCK_LAB_REQUESTS: LabRequest[] = [
  {
    request_id: "REQ-7001",
    patient_id: "P-1001",
    doctor_id: "S-5002",
    test_type: "Lipid Profile",
    priority: "Urgent",
    date: new Date().toISOString(),
    status: "Pending",
    doctor_notes: "Evaluate cardiovascular risk. Fasting sample required.",
    consent_status: true,
    insurance_coverage: true
  },
  {
    request_id: "REQ-7002",
    patient_id: "P-1002",
    doctor_id: "S-5002",
    test_type: "Complete Blood Count",
    priority: "Normal",
    date: new Date().toISOString(),
    status: "Sample Collected",
    doctor_notes: "Routine health check monitoring.",
    consent_status: true,
    insurance_coverage: false
  }
];

const MOCK_LAB_SAMPLES: LabSample[] = [
  {
    sample_id: "SMP-901",
    patient_id: "P-1002",
    request_id: "REQ-7002",
    collection_date: new Date().toISOString(),
    collector_id: "S-5003",
    sample_type: "Blood",
    sample_condition: "Good",
    storage_location: "REFRIG-01-A",
    status: "Received"
  }
];

const MOCK_LAB_RESULTS: LabTestResult[] = [];
const MOCK_LAB_REPORTS: LabReport[] = [];

const MOCK_INVENTORY: InventoryItem[] = [
  {
    drug_id: "D-201",
    drug_name: "Atorvastatin 20mg",
    category: "Cardiovascular",
    form: "Tablet",
    total_quantity: 1200,
    reorder_level: 200,
    manufacturer: "Sun Pharma",
    storage_location: "Rack A-12",
    vendor_id: "V-901",
    batches: [
      { batch_number: "BN-445", expiry_date: "2025-12-01", quantity: 800, unit_price: 15.5 },
      { batch_number: "BN-882", expiry_date: "2024-06-15", quantity: 400, unit_price: 15.5 }
    ]
  }
];

const MOCK_VENDOR_SUPPLIES: VendorSupply[] = [
  { supply_id: 'S-101', vendor_id: 'V-901', drug_name: 'Atorvastatin 20mg', batch_number: 'BN-900', quantity_supplied: 500, unit_price: 14.0, supply_date: '2023-11-15', status: 'Delivered' }
];

const MOCK_BEDS: Bed[] = [
  { bed_id: "ICU-A-01", ward_id: "ICU-A", type: "Ventilator Bed", status: "Occupied", patient_id: "P-1001", cleaning_status: "Cleaned", isolation_flag: true },
  { bed_id: "ICU-A-02", ward_id: "ICU-A", type: "Ventilator Bed", status: "Available", cleaning_status: "Cleaned", isolation_flag: false },
  { bed_id: "ICU-A-03", ward_id: "ICU-A", type: "Ventilator Bed", status: "Available", cleaning_status: "Pending", isolation_flag: false },
  { bed_id: "WARD-4A-01", ward_id: "WARD-4A", type: "General Bed", status: "Available", cleaning_status: "Cleaned", isolation_flag: false },
  { bed_id: "WARD-4A-02", ward_id: "WARD-4A", type: "General Bed", status: "Available", cleaning_status: "Cleaned", isolation_flag: false },
];

const MOCK_NURSING_LOGS: NursingLog[] = [
  {
    log_id: "LOG-1",
    patient_id: "P-1001",
    nurse_id: "S-5003",
    log_date: new Date().toISOString(),
    vitals: { blood_pressure: "120/80", heart_rate: 72, temperature: 37, spo2: 98, respiration_rate: 18, pain_scale: 2 },
    medication_administered: [],
    iv_fluids: [],
    wound_care: [],
    notes: "Patient stable. Monitoring vitals every 4 hours.",
    attachments: []
  }
];

const MOCK_ASSIGNMENTS: PatientAssignment[] = [];
const MOCK_PHARMACY_BILLS: PharmacyBill[] = [];
const MOCK_AUDIT_LOGS: AuditLog[] = [];

const MOCK_STAFF: StaffProfile[] = [
  { staff_id: "S-5001", name: "Raghavendra Rao", role: Role.SUPER_ADMIN, department: "Executive", contract_type: "Full-time", joining_date: "2010-01-01" },
  { staff_id: "S-5002", name: "Dr. Satyavathi", role: Role.DOCTOR, department: "Cardiology", contract_type: "Full-time", joining_date: "2015-03-12" },
  { staff_id: "S-5003", name: "Nurse Lakshmi", role: Role.NURSE, department: "ICU", contract_type: "Full-time", joining_date: "2018-06-20" },
  { staff_id: "S-5004", name: "Chiranjeevi", role: Role.STAFF, department: "Laboratory", contract_type: "Full-time", joining_date: "2019-05-15" }
];

const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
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
];

export const db = {
  getPatients: () => [...MOCK_PATIENTS],
  getInventory: () => [...MOCK_INVENTORY],
  getPrescriptions: () => [...MOCK_PRESCRIPTIONS],
  getVendorSupplies: () => [...MOCK_VENDOR_SUPPLIES],
  getPharmacyBills: () => [...MOCK_PHARMACY_BILLS],
  
  // --- LABORATORY DATABASE METHODS ---
  getLabRequests: () => [...MOCK_LAB_REQUESTS],
  addLabRequest: (req: LabRequest) => MOCK_LAB_REQUESTS.unshift(req),
  updateLabRequestStatus: (id: string, status: LabRequest['status']) => {
    const r = MOCK_LAB_REQUESTS.find(req => req.request_id === id);
    if (r) r.status = status;
  },

  getLabSamples: () => [...MOCK_LAB_SAMPLES],
  addLabSample: (sample: LabSample) => MOCK_LAB_SAMPLES.unshift(sample),
  updateSampleStatus: (id: string, status: LabSample['status']) => {
    const s = MOCK_LAB_SAMPLES.find(samp => samp.sample_id === id);
    if (s) s.status = status;
  },

  getLabResults: (patientId?: string) => 
    patientId ? MOCK_LAB_RESULTS.filter(r => r.patient_id === patientId) : [...MOCK_LAB_RESULTS],
  addLabResult: (result: LabTestResult) => MOCK_LAB_RESULTS.unshift(result),
  
  getLabReports: () => [...MOCK_LAB_REPORTS],
  addLabReport: (report: LabReport) => MOCK_LAB_REPORTS.unshift(report),

  // Other modules
  addInventoryItem: (item: InventoryItem) => MOCK_INVENTORY.unshift(item),
  updateInventoryStock: (id: string, q: number) => {
    const item = MOCK_INVENTORY.find(i => i.drug_id === id);
    if (item) item.total_quantity -= q;
  },
  processDispense: (rxId: string, its: any) => {
    const rx = MOCK_PRESCRIPTIONS.find(r => r.id === rxId);
    if (rx) rx.status = 'Dispensed';
  },
  addPharmacyBill: (b: PharmacyBill) => MOCK_PHARMACY_BILLS.unshift(b),
  updateVendorSupply: (id: string, st: VendorSupply['status']) => {
    const s = MOCK_VENDOR_SUPPLIES.find(sup => sup.supply_id === id);
    if (s) s.status = st;
  },
  getStaff: () => [...MOCK_STAFF],
  addStaff: (profile: StaffProfile) => MOCK_STAFF.unshift(profile),
  updateStaff: (id: string, up: Partial<StaffProfile>) => {
    const s = MOCK_STAFF.find(st => st.staff_id === id);
    if (s) Object.assign(s, up);
  },
  deleteStaff: (id: string) => {
    const idx = MOCK_STAFF.findIndex(st => st.staff_id === id);
    if (idx !== -1) MOCK_STAFF.splice(idx, 1);
  },
  getLeaveRequests: () => [...MOCK_LEAVE_REQUESTS],
  addLeaveRequest: (req: LeaveRequest) => MOCK_LEAVE_REQUESTS.unshift(req),
  updateLeaveStatus: (id: string, status: LeaveRequest['approval_status']) => {
    const req = MOCK_LEAVE_REQUESTS.find(r => r.leave_id === id);
    if (req) req.approval_status = status;
  },
  addPatient: (patient: Patient) => MOCK_PATIENTS.unshift(patient),
  calculateAge,
  getBeds: () => [...MOCK_BEDS],
  getAssignments: () => [...MOCK_ASSIGNMENTS],
  getNursingLogs: (pId?: string) => 
    pId ? MOCK_NURSING_LOGS.filter(l => l.patient_id === pId) : [...MOCK_NURSING_LOGS],
  addNursingLog: (log: NursingLog) => MOCK_NURSING_LOGS.unshift(log),
  addAssignment: (ass: PatientAssignment) => MOCK_ASSIGNMENTS.unshift(ass),
  updateBed: (bId: string, up: Partial<Bed>) => {
    const bed = MOCK_BEDS.find(b => b.bed_id === bId);
    if (bed) Object.assign(bed, up);
  },
  getConsultations: (pId?: string) => pId ? MOCK_CONSULTATIONS.filter(c => c.patient_id === pId) : [...MOCK_CONSULTATIONS],
  addConsultation: (c: Consultation) => MOCK_CONSULTATIONS.unshift(c),
  addPrescription: (p: Prescription) => MOCK_PRESCRIPTIONS.unshift(p),
  updatePrescriptionStatus: (id: string, st: Prescription['status']) => {
    const rx = MOCK_PRESCRIPTIONS.find(r => r.id === id);
    if (rx) rx.status = st;
  },
  
  // --- AUDIT LOGGING ---
  getAuditLogs: (userId?: string) => 
    userId ? MOCK_AUDIT_LOGS.filter(l => l.user_id === userId) : [...MOCK_AUDIT_LOGS],
  addAuditLog: (log: Omit<AuditLog, 'log_id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      ...log,
      log_id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    MOCK_AUDIT_LOGS.unshift(newLog);
  }
};
