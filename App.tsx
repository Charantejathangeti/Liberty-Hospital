
import React, { useState, useEffect } from 'react';
import { Role, RoleTeluguNames } from './types.ts';
import { MODULES } from './constants.tsx';
import Sidebar from './components/Sidebar.tsx';
import Header from './components/Header.tsx';
import Dashboard from './modules/Dashboard.tsx';
import PatientManagement from './modules/PatientManagement.tsx';
import DoctorPortal from './modules/DoctorPortal.tsx';
import NursePortal from './modules/NursePortal.tsx';
import PharmacyModule from './modules/PharmacyModule.tsx';
import LaboratoryModule from './modules/LaboratoryModule.tsx';
import StaffManagement from './modules/StaffManagement.tsx';
import PayrollModule from './modules/PayrollModule.tsx';
import LeaveModule from './modules/LeaveModule.tsx';
import BillingModule from './modules/BillingModule.tsx';
import SuperAdminModule from './modules/SuperAdminModule.tsx';
import ICUWardsModule from './modules/ICUWardsModule.tsx';

const App: React.FC = () => {
  const [activeRole, setActiveRole] = useState<Role>(Role.SUPER_ADMIN);
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const allowedModules = MODULES.filter(m => m.roles.includes(activeRole));

  useEffect(() => {
    if (!allowedModules.find(m => m.id === activeModule)) {
      setActiveModule('dashboard');
    }
  }, [activeRole, allowedModules, activeModule]);

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <Dashboard activeRole={activeRole} />;
      case 'patients': return <PatientManagement activeRole={activeRole} />;
      case 'doctor': return <DoctorPortal activeRole={activeRole} />;
      case 'nurse': return <NursePortal activeRole={activeRole} />;
      case 'pharmacy': return <PharmacyModule activeRole={activeRole} />;
      case 'laboratory': return <LaboratoryModule activeRole={activeRole} />;
      case 'icu_wards': return <ICUWardsModule activeRole={activeRole} />;
      case 'staff': return <StaffManagement activeRole={activeRole} />;
      case 'hr_payroll': return <PayrollModule activeRole={activeRole} />;
      case 'leave': return <LeaveModule activeRole={activeRole} />;
      case 'billing': return <BillingModule activeRole={activeRole} />;
      case 'super_admin': return <SuperAdminModule />;
      default:
        return (
          <div className="p-8 text-center">
            <h2 className="text-2xl font-bold text-slate-400">Module "{activeModule}" is under construction</h2>
            <p className="text-slate-500">The implementation for this specialized module follows the design specification.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">
      <Sidebar 
        activeModule={activeModule} 
        setActiveModule={setActiveModule} 
        allowedModules={allowedModules}
        isOpen={isSidebarOpen}
      />
      
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header 
          activeRole={activeRole} 
          setActiveRole={setActiveRole} 
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          roleName={RoleTeluguNames[activeRole]}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {renderModule()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
