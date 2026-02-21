
import React from 'react';
import { Role } from './types';

export interface ModuleConfig {
  id: string;
  name: string;
  icon: string;
  roles: Role[];
}

export const MODULES: ModuleConfig[] = [
  { id: 'dashboard', name: 'Dashboard', icon: 'fa-chart-line', roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.DOCTOR, Role.NURSE, Role.STAFF] },
  { id: 'patients', name: 'Patient Management', icon: 'fa-user-injured', roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.DOCTOR, Role.NURSE, Role.PATIENT] },
  { id: 'doctor', name: 'Doctor Portal', icon: 'fa-user-md', roles: [Role.SUPER_ADMIN, Role.DOCTOR] },
  { id: 'nurse', name: 'Nurse Portal', icon: 'fa-user-nurse', roles: [Role.SUPER_ADMIN, Role.NURSE] },
  { id: 'pharmacy', name: 'Pharmacy', icon: 'fa-pills', roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.STAFF] },
  { id: 'laboratory', name: 'Laboratory', icon: 'fa-vial', roles: [Role.SUPER_ADMIN, Role.DOCTOR, Role.STAFF] },
  { id: 'icu_wards', name: 'ICU/Wards', icon: 'fa-procedures', roles: [Role.SUPER_ADMIN, Role.NURSE, Role.DOCTOR] },
  { id: 'canteen', name: 'Canteen', icon: 'fa-utensils', roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.STAFF] },
  { id: 'billing', name: 'Billing & Claims', icon: 'fa-file-invoice-dollar', roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.PATIENT, Role.INSURANCE] },
  { id: 'staff', name: 'Staff Management', icon: 'fa-users-cog', roles: [Role.SUPER_ADMIN, Role.ADMIN] },
  { id: 'hr_payroll', name: 'Attendance & Payroll', icon: 'fa-money-check-alt', roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.STAFF] },
  { id: 'leave', name: 'Leave Management', icon: 'fa-calendar-minus', roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.STAFF] },
  { id: 'admin', name: 'Admin Portal', icon: 'fa-shield-alt', roles: [Role.SUPER_ADMIN, Role.ADMIN] },
  { id: 'super_admin', name: 'Super Admin', icon: 'fa-user-shield', roles: [Role.SUPER_ADMIN] },
  { id: 'vendors', name: 'Vendors', icon: 'fa-truck', roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.VENDOR] },
  { id: 'reporting', name: 'Reports & Analytics', icon: 'fa-chart-bar', roles: [Role.SUPER_ADMIN, Role.ADMIN] },
];
