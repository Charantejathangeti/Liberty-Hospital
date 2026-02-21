
export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  DOCTOR = 'DOCTOR',
  NURSE = 'NURSE',
  STAFF = 'STAFF',
  PATIENT = 'PATIENT',
  VENDOR = 'VENDOR',
  INSURANCE = 'INSURANCE'
}

export const RoleTeluguNames: Record<Role, string> = {
  [Role.SUPER_ADMIN]: 'Raghavendra Rao',
  [Role.ADMIN]: 'Lakshmi Narayana',
  [Role.DOCTOR]: 'Dr. Satyavathi',
  [Role.NURSE]: 'Sowjanya',
  [Role.STAFF]: 'Chiranjeevi',
  [Role.PATIENT]: 'Anusha',
  [Role.VENDOR]: 'Venkatesh',
  [Role.INSURANCE]: 'Harika'
};

export interface Patient {
  patient_id: string;
  registration_date: string;
  visit_type: 'New' | 'Follow-up' | 'Emergency';
  department: string;
  title: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  name: string;
  dob: string;
  age: number;
  gender: string;
  marital_status: string;
  nationality: string;
  blood_group: string;
  id_type: string;
  id_number: string;
  photo_url?: string;
  contact: string;
  alternate_phone?: string;
  email: string;
  communication_preference: 'Phone' | 'SMS' | 'WhatsApp' | 'Email';
  present_address: string;
  permanent_address: string;
  is_permanent_same_as_present: boolean;
  emergency_name: string;
  emergency_relationship: string;
  emergency_phone: string;
  emergency_permission: boolean;
  education?: string;
  occupation?: string;
  employer?: string;
  income_range?: string;
  religion?: string;
  mother_tongue?: string;
  smoking_status: 'Never' | 'Former' | 'Current';
  alcohol_use: 'Never' | 'Occasionally' | 'Regularly';
  payment_type: 'Self-pay' | 'Insurance' | 'Corporate' | 'Government';
  insurance_provider?: string;
  policy_number?: string;
  govt_scheme_name?: string;
  referred_by: string;
  chief_complaint: string;
  illness_duration?: string;
  existing_diagnoses: string[];
  pain_presence: boolean;
  consent_treatment: boolean;
  consent_data_share: boolean;
  consent_reminders: boolean;
  consent_anonymized_data: boolean;
  acknowledge_privacy: boolean;
  status: 'In-Patient' | 'Out-Patient' | 'Discharged' | 'Registered';
}

export interface MedicationAdministered {
  dispense_id: string;
  prescription_id: string;
  patient_id: string;
  doctor_id: string;
  drug_name: string;
  dosage: string;
  frequency: string;
  duration: number;
  quantity_dispensed: number;
  pharmacist_id: string;
  date: string;
  notes?: string;
}

export interface PharmacyBill {
  bill_id: string;
  patient_id: string;
  prescription_id: string;
  items: { name: string; qty: number; price: number; total: number }[];
  total_amount: number;
  payment_method: 'Cash' | 'Card' | 'Insurance' | 'Online';
  insurance_claim_id?: string;
  billing_date: string;
  invoice_number: string;
  status: 'Unpaid' | 'Paid' | 'Pending Insurance';
}

export interface VendorSupply {
  supply_id: string;
  vendor_id: string;
  drug_name: string;
  batch_number: string;
  quantity_supplied: number;
  unit_price: number;
  supply_date: string;
  status: 'Pending' | 'Delivered' | 'Verified';
}

export interface DrugBatch {
  batch_number: string;
  expiry_date: string;
  quantity: number;
  unit_price: number;
}

export interface InventoryItem {
  drug_id: string;
  drug_name: string;
  category: string;
  form: 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Inhaler';
  total_quantity: number;
  reorder_level: number;
  batches: DrugBatch[];
  manufacturer: string;
  storage_location: string;
  vendor_id: string;
  notes?: string;
}

export interface PrescriptionItem {
  drug: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
}

export interface Prescription {
  id: string;
  patient_id: string;
  consultation_id: string;
  doctor_id: string;
  date: string;
  items: PrescriptionItem[];
  status: 'Pending' | 'Dispensed' | 'Partial';
}

// --- LABORATORY MODULE TYPES ---

export interface LabRequest {
  request_id: string;
  patient_id: string;
  doctor_id: string;
  test_type: string;
  priority: 'Normal' | 'Urgent' | 'Emergency';
  date: string;
  status: 'Pending' | 'Sample Collected' | 'Result Entry' | 'Completed';
  doctor_notes: string;
  consent_status: boolean;
  insurance_coverage: boolean;
}

export interface LabSample {
  sample_id: string;
  patient_id: string;
  request_id: string;
  collection_date: string;
  collector_id: string;
  sample_type: 'Blood' | 'Urine' | 'Saliva' | 'Tissue' | 'Swab';
  sample_condition: 'Good' | 'Damaged' | 'Insufficient';
  storage_location: string;
  status: 'In Transit' | 'Received' | 'Processed';
}

export interface ResultParameter {
  name: string;
  value: string | number;
  unit: string;
  reference_range: string;
  is_abnormal: boolean;
}

export interface LabTestResult {
  result_id: string;
  request_id: string;
  patient_id: string;
  technician_id: string;
  result_date: string;
  parameters: ResultParameter[];
  attachments: string[]; // URLs
  verification_status: 'Pending' | 'Verified' | 'Rejected';
  verified_by?: string;
  comments?: string;
}

export interface LabReport {
  report_id: string;
  patient_id: string;
  request_id: string;
  report_type: 'Summary' | 'Detailed' | 'Compliance' | 'Insurance';
  generated_date: string;
  approval_status: 'Approved' | 'Draft';
  signed_by: string;
}

export interface Consultation {
  id: string;
  patient_id: string;
  doctor_id: string;
  date: string;
  vitals: {
    bp: string;
    heart_rate: string;
    temp: string;
    spo2: string;
    respiration_rate: string;
    pain_score: string;
  };
  symptoms: string;
  diagnosis: string;
  plan: string;
}

export interface StaffProfile {
  staff_id: string;
  name: string;
  role: Role;
  department: string;
  contract_type: 'Full-time' | 'Contract' | 'Part-time';
  joining_date: string;
}

export interface LeaveRequest {
  leave_id: string;
  staff_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  approval_status: 'Pending' | 'Approved' | 'Rejected';
}

export interface IvFluidRecord {
  fluid_type: string;
  rate: string;
  volume?: number;
  start_time?: string;
  end_time?: string;
}

export interface WoundCareRecord {
  location: string;
  type: string;
  dressing_change: boolean;
  notes?: string;
}

export interface NursingLog {
  log_id: string;
  patient_id: string;
  nurse_id: string;
  log_date: string;
  vitals: {
    blood_pressure: string;
    heart_rate: number;
    temperature: number;
    spo2: number;
    respiration_rate: number;
    pain_scale: number | null;
  };
  medication_administered: { drug_name: string; dosage: string; time: string }[];
  iv_fluids: IvFluidRecord[];
  wound_care: WoundCareRecord[];
  notes: string;
  attachments: string[];
}

export interface Bed {
  bed_id: string;
  ward_id: string;
  type: string;
  status: 'Available' | 'Occupied' | 'Under Maintenance' | 'Reserved';
  patient_id?: string;
  nurse_id?: string;
  cleaning_status: 'Cleaned' | 'Pending' | 'Needs Attention';
  isolation_flag: boolean;
}

export interface PatientAssignment {
  assignment_id: string;
  patient_id: string;
  ward_id: string;
  bed_id: string;
  nurse_id: string;
  assignment_date: string;
  shift: 'Morning' | 'Evening' | 'Night';
  status: 'Active' | 'Completed' | 'Transferred';
}

export interface AuditLog {
  log_id: string;
  timestamp: string;
  user_id: string;
  user_role: Role;
  action: string;
  module: string;
  details: string;
  ip_address?: string;
}
