
import React, { useState, useMemo, useEffect } from 'react';
import { Role, InventoryItem, Prescription, MedicationAdministered, PharmacyBill, VendorSupply, DrugBatch } from '../types.ts';
import { db } from '../services/dbService.ts';

const PharmacyModule: React.FC<{ activeRole: Role }> = ({ activeRole }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'dispensing' | 'pos' | 'vendors'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Data State
  const [inventory, setInventory] = useState<InventoryItem[]>(db.getInventory());
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(db.getPrescriptions());
  const [vendorSupplies, setVendorSupplies] = useState<VendorSupply[]>(db.getVendorSupplies());
  const [bills, setBills] = useState<PharmacyBill[]>(db.getPharmacyBills());

  // POS State
  const [posCart, setPosCart] = useState<{ name: string; drug_id: string; qty: number; price: number; total: number }[]>([]);
  const [posSearch, setPosSearch] = useState('');

  // Modals
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [showDispenseModal, setShowDispenseModal] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

  // Form State for new SKU
  const [newSku, setNewSku] = useState({
    name: '', category: 'Cardiovascular', form: 'Tablet' as any, reorder: 100, manufacturer: '', location: '', unit_price: 0, batch_number: '', expiry_date: ''
  });

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => 
      item.drug_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.drug_id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [inventory, searchQuery]);

  const posSearchResults = useMemo(() => {
    if (!posSearch) return [];
    return inventory.filter(item => item.drug_name.toLowerCase().includes(posSearch.toLowerCase()) && item.total_quantity > 0);
  }, [inventory, posSearch]);

  const stats = useMemo(() => ({
    lowStock: inventory.filter(i => i.total_quantity <= i.reorder_level).length,
    nearExpiry: inventory.filter(i => i.batches.some(b => new Date(b.expiry_date) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000))).length,
    totalValue: inventory.reduce((acc, curr) => acc + curr.batches.reduce((bAcc, b) => bAcc + (b.quantity * b.unit_price), 0), 0)
  }), [inventory]);

  // WORKFLOW: INVENTORY
  const handleAddSku = (e: React.FormEvent) => {
    e.preventDefault();
    const item: InventoryItem = {
      drug_id: `D-${Date.now().toString().slice(-4)}`,
      drug_name: newSku.name,
      category: newSku.category,
      form: newSku.form,
      total_quantity: 0,
      reorder_level: newSku.reorder,
      manufacturer: newSku.manufacturer,
      storage_location: newSku.location,
      vendor_id: 'V-GENERIC',
      batches: []
    };
    db.addInventoryItem(item);
    refreshData();
    setShowInventoryModal(false);
    resetSkuForm();
    alert(`SKU ${item.drug_name} registered.`);
  };

  const resetSkuForm = () => {
    setNewSku({
      name: '', category: 'Cardiovascular', form: 'Tablet', reorder: 100, manufacturer: '', location: '', unit_price: 0, batch_number: '', expiry_date: ''
    });
  };

  const refreshData = () => {
    setInventory(db.getInventory());
    setPrescriptions(db.getPrescriptions());
    setVendorSupplies(db.getVendorSupplies());
    setBills(db.getPharmacyBills());
  };

  // WORKFLOW: DISPENSING
  const handleDispense = () => {
    if (!selectedPrescription) return;
    
    const dispenseItems = selectedPrescription.items.map(it => ({
      drug: it.drug,
      qty: parseInt(it.duration) || 1 // Simple mock qty calculation
    }));

    db.processDispense(selectedPrescription.id, dispenseItems);
    
    // Auto-generate Bill
    const billItems = dispenseItems.map(it => {
      const inv = inventory.find(i => i.drug_name === it.drug);
      const price = inv?.batches[0]?.unit_price || 0;
      return { name: it.drug, qty: it.qty, price, total: it.qty * price };
    });

    const total = billItems.reduce((s, i) => s + i.total, 0);
    db.addPharmacyBill({
      bill_id: `B-${Date.now()}`,
      patient_id: selectedPrescription.patient_id,
      prescription_id: selectedPrescription.id,
      items: billItems,
      total_amount: total,
      payment_method: 'Insurance',
      billing_date: new Date().toISOString(),
      invoice_number: `INV-RX-${Date.now().toString().slice(-6)}`,
      status: 'Pending Insurance'
    });

    refreshData();
    setShowDispenseModal(false);
    setSelectedPrescription(null);
    alert("Dispensing complete. Stock updated and billing processed.");
  };

  // WORKFLOW: POS (Retail)
  const addToCart = (item: InventoryItem) => {
    const existing = posCart.find(c => c.drug_id === item.drug_id);
    if (existing) {
      if (existing.qty >= item.total_quantity) {
        alert("Cannot exceed available stock.");
        return;
      }
      setPosCart(posCart.map(c => c.drug_id === item.drug_id ? { ...c, qty: c.qty + 1, total: (c.qty + 1) * c.price } : c));
    } else {
      const price = item.batches[0]?.unit_price || 0;
      setPosCart([...posCart, { name: item.drug_name, drug_id: item.drug_id, qty: 1, price, total: price }]);
    }
    setPosSearch('');
  };

  const removeFromCart = (drug_id: string) => {
    setPosCart(posCart.filter(c => c.drug_id !== drug_id));
  };

  const handleCheckout = () => {
    if (posCart.length === 0) return;
    
    const subtotal = posCart.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.12; // 12% GST
    const finalTotal = subtotal + tax;

    const bill: PharmacyBill = {
      bill_id: `BILL-POS-${Date.now()}`,
      patient_id: 'WALK-IN',
      prescription_id: 'RETAIL-POS',
      items: posCart,
      total_amount: finalTotal,
      payment_method: 'Cash',
      billing_date: new Date().toISOString(),
      invoice_number: `INV-RET-${Date.now().toString().slice(-6)}`,
      status: 'Paid'
    };

    posCart.forEach(item => db.updateInventoryStock(item.drug_id, item.qty));
    db.addPharmacyBill(bill);
    
    refreshData();
    setPosCart([]);
    alert(`RETAIL_SUCCESS: Invoice ${bill.invoice_number} generated for ₹${finalTotal.toFixed(2)}`);
  };

  // WORKFLOW: VENDORS
  const handleVerifySupply = (id: string) => {
    db.updateVendorSupply(id, 'Verified');
    refreshData();
    alert("Supply verified and stock levels admitted into inventory.");
  };

  const cartSubtotal = posCart.reduce((acc, curr) => acc + curr.total, 0);
  const cartTax = cartSubtotal * 0.12;
  const cartTotal = cartSubtotal + cartTax;

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* Pharmacy Header */}
      <div className="flex items-end justify-between border-b border-slate-200 pb-4 bg-white/50 backdrop-blur-sm sticky top-0 z-20 pt-2 px-2">
        <div className="flex flex-col">
          <div className="flex items-center space-x-3 mb-1">
             <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Master Pharmacy Hub • Station #P1 • Local Time: {new Date().toLocaleTimeString()}</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Pharmacy Management Console</h1>
        </div>
        <div className="flex space-x-1">
          {[
            { id: 'dashboard', name: 'Dashboard' },
            { id: 'inventory', name: 'Inventory Master' },
            { id: 'dispensing', name: 'Clinical Dispense' },
            { id: 'pos', name: 'Retail POS' },
            { id: 'vendors', name: 'Vendors & Supply' }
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

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div className="bg-indigo-950 p-8 text-white border-l-8 border-indigo-500 shadow-2xl relative overflow-hidden">
               <div className="relative z-10">
                 <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 mb-2">Operational Health Dashboard</h3>
                 <p className="text-3xl font-black tracking-tighter">₹{(stats.totalValue / 1000).toFixed(1)}k <span className="text-sm font-bold opacity-50">Current Asset Value</span></p>
                 <div className="mt-8 grid grid-cols-3 gap-4">
                    <div className="bg-white/5 border border-white/10 p-4">
                       <p className="text-[8px] font-black text-indigo-400 uppercase mb-1">Critical Stock</p>
                       <p className="text-xl font-black text-rose-500">{stats.lowStock} <span className="text-[10px] opacity-50">SKUs</span></p>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-4">
                       <p className="text-[8px] font-black text-indigo-400 uppercase mb-1">Near Expiry</p>
                       <p className="text-xl font-black text-amber-500">{stats.nearExpiry} <span className="text-[10px] opacity-50">Batches</span></p>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-4">
                       <p className="text-[8px] font-black text-indigo-400 uppercase mb-1">Daily Invoices</p>
                       <p className="text-xl font-black text-emerald-500">{bills.length} <span className="text-[10px] opacity-50">Transactions</span></p>
                    </div>
                 </div>
               </div>
               <i className="fas fa-prescription absolute bottom-[-50px] right-[-30px] text-white/5 text-[220px]"></i>
            </div>

            <div className="grid grid-cols-2 gap-6">
               <div className="bg-white border border-slate-200 p-5">
                  <h3 className="text-[10px] font-black uppercase text-slate-900 tracking-widest mb-5 border-b pb-2">Pending Clinical Queue</h3>
                  <div className="space-y-3">
                     {prescriptions.filter(p => p.status === 'Pending').map(p => (
                       <div key={p.id} className="p-3 bg-slate-50 border border-slate-100 flex justify-between items-center group hover:border-indigo-500 transition-all">
                          <div>
                             <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{p.id}</p>
                             <p className="text-[8px] font-bold text-slate-400 uppercase">{p.items.length} Drug Line Items</p>
                          </div>
                          <button 
                            onClick={() => { setSelectedPrescription(p); setShowDispenseModal(true); }}
                            className="px-3 py-1 bg-white border border-indigo-200 text-indigo-600 text-[8px] font-black uppercase hover:bg-indigo-600 hover:text-white"
                          >
                            Execute
                          </button>
                       </div>
                     ))}
                     {prescriptions.filter(p => p.status === 'Pending').length === 0 && (
                       <p className="text-[10px] text-slate-400 uppercase font-black py-4 text-center">Queue Empty</p>
                     )}
                  </div>
               </div>
               <div className="bg-white border border-slate-200 p-5">
                  <h3 className="text-[10px] font-black uppercase text-slate-900 tracking-widest mb-5 border-b pb-2">Recent Settlements</h3>
                  <div className="space-y-2">
                     {bills.slice(0, 5).map(b => (
                       <div key={b.bill_id} className="flex justify-between items-center text-[9px]">
                          <span className="font-black text-slate-400 uppercase">{b.invoice_number}</span>
                          <span className="font-black text-slate-900">₹{b.total_amount.toFixed(2)}</span>
                       </div>
                     ))}
                     {bills.length === 0 && <p className="text-[10px] text-slate-400 uppercase font-black py-4 text-center">No Data</p>}
                  </div>
               </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-4 space-y-6">
             <div className="bg-white border border-slate-200 p-5">
                <h3 className="text-[10px] font-black uppercase text-slate-900 tracking-widest mb-6">Quick Actions Control</h3>
                <div className="space-y-2">
                   <button onClick={() => setShowInventoryModal(true)} className="w-full text-left p-4 border border-slate-100 hover:bg-indigo-50 flex items-center group transition-all">
                      <div className="w-8 h-8 bg-indigo-50 flex items-center justify-center text-indigo-600 mr-4 group-hover:scale-110 transition-transform"><i className="fas fa-plus"></i></div>
                      <span className="text-[10px] font-black uppercase text-slate-600">Register New SKU Master</span>
                   </button>
                   <button onClick={() => setActiveTab('pos')} className="w-full text-left p-4 border border-slate-100 hover:bg-emerald-50 flex items-center group transition-all">
                      <div className="w-8 h-8 bg-emerald-50 flex items-center justify-center text-emerald-600 mr-4 group-hover:scale-110 transition-transform"><i className="fas fa-shopping-cart"></i></div>
                      <span className="text-[10px] font-black uppercase text-slate-600">Launch Retail POS Module</span>
                   </button>
                   <button onClick={() => setActiveTab('vendors')} className="w-full text-left p-4 border border-slate-100 hover:bg-rose-50 flex items-center group transition-all">
                      <div className="w-8 h-8 bg-rose-50 flex items-center justify-center text-rose-600 mr-4 group-hover:scale-110 transition-transform"><i className="fas fa-truck-loading"></i></div>
                      <span className="text-[10px] font-black uppercase text-slate-600">Supply Chain Verification</span>
                   </button>
                </div>
             </div>
             
             <div className="bg-slate-900 p-6 text-white border-b-8 border-rose-500">
                <h3 className="text-[9px] font-black uppercase tracking-widest text-rose-500 mb-4">Urgent Supply Alerts</h3>
                <div className="space-y-4">
                   {inventory.filter(i => i.total_quantity <= i.reorder_level).map(i => (
                     <div key={i.drug_id} className="flex justify-between items-center bg-white/5 p-3 border border-white/5">
                        <div>
                           <p className="text-[10px] font-black uppercase">{i.drug_name}</p>
                           <p className="text-[8px] font-bold text-slate-500 uppercase">Stock: {i.total_quantity} | Lvl: {i.reorder_level}</p>
                        </div>
                        <i className="fas fa-exclamation-triangle text-rose-500 animate-pulse"></i>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white border border-slate-200 p-2 shadow-sm px-4 py-3">
            <div className="flex items-center flex-1">
              <i className="fas fa-search text-slate-300 text-xs mr-3"></i>
              <input 
                type="text" 
                placeholder="Global Drug Master Search (Name, ID, Manufacturer)..." 
                className="bg-transparent border-none focus:ring-0 text-sm font-bold uppercase py-1 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button onClick={()=>setShowInventoryModal(true)} className="px-6 py-2 bg-slate-950 text-white text-[9px] font-black uppercase tracking-widest shadow-xl ml-4 transition-all hover:bg-indigo-600">+ Register New SKU</button>
          </div>

          <div className="bg-white border border-slate-200 shadow-xl overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                 <tr>
                   <th className="px-6 py-4">Drug Master Details</th>
                   <th className="px-4 py-4 text-center">Classification</th>
                   <th className="px-4 py-4 text-center">Stock Health</th>
                   <th className="px-4 py-4 text-center">Active Batches</th>
                   <th className="px-4 py-4">Rack Cell</th>
                   <th className="px-6 py-4 text-right">Ops Control</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {filteredInventory.map(item => (
                   <tr key={item.drug_id} className="hover:bg-slate-50 transition-colors group text-[11px]">
                     <td className="px-6 py-4">
                       <div className="font-black text-slate-900 uppercase tracking-tight">{item.drug_name}</div>
                       <div className="text-[9px] font-mono text-slate-400 mt-0.5">{item.drug_id} • {item.manufacturer}</div>
                     </td>
                     <td className="px-4 py-4 text-center">
                        <span className="px-2 py-0.5 border border-slate-200 text-[8px] font-black uppercase text-slate-500">{item.category}</span>
                     </td>
                     <td className="px-4 py-4">
                        <div className="flex flex-col items-center">
                           <span className={`font-black ${item.total_quantity <= item.reorder_level ? 'text-rose-600' : 'text-slate-900'}`}>{item.total_quantity} UNIT</span>
                           <div className="w-16 bg-slate-100 h-1 mt-1"><div className={`${item.total_quantity <= item.reorder_level ? 'bg-rose-500' : 'bg-emerald-500'} h-full`} style={{width: `${Math.min(100, (item.total_quantity / 1000) * 100)}%`}}></div></div>
                        </div>
                     </td>
                     <td className="px-4 py-4 text-center font-bold text-slate-400 uppercase">{item.batches.length} Batches</td>
                     <td className="px-4 py-4 font-black text-slate-400 uppercase">{item.storage_location}</td>
                     <td className="px-6 py-4 text-right">
                        <div className="flex justify-end space-x-2">
                           <button 
                              onClick={() => alert("Launching SKU Editor for " + item.drug_name)}
                              className="w-8 h-8 flex items-center justify-center bg-white border border-slate-100 text-slate-300 hover:text-indigo-600"
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                           <button 
                              onClick={() => {
                                if(confirm("AUTHORIZE_DELETION: Are you sure you want to remove " + item.drug_name + " from Master Inventory?")) {
                                  setInventory(inventory.filter(i => i.drug_id !== item.drug_id));
                                }
                              }}
                              className="w-8 h-8 flex items-center justify-center bg-white border border-slate-100 text-slate-300 hover:text-rose-600"
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                        </div>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        </div>
      )}

      {activeTab === 'dispensing' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
          {prescriptions.map(p => (
            <div key={p.id} className={`p-6 border-2 transition-all flex flex-col justify-between ${
              p.status === 'Pending' ? 'bg-white border-indigo-100 hover:border-indigo-500 shadow-md' : 'bg-slate-50 border-slate-100 grayscale'
            }`}>
               <div>
                  <div className="flex justify-between items-start mb-6">
                     <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500"><i className="fas fa-file-prescription text-lg"></i></div>
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{p.id}</span>
                  </div>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{p.patient_id === 'P-1001' ? 'Anusha Reddy' : 'Generic Case'}</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">Ref: Dr. Satyavathi • {p.date.split('T')[0]}</p>
                  
                  <div className="mt-6 space-y-2">
                     {p.items.map((it, idx) => (
                       <div key={idx} className="flex justify-between items-center text-[10px] border-b border-slate-50 pb-1">
                          <span className="font-bold text-slate-600 uppercase">{it.drug}</span>
                          <span className="font-black text-slate-400">{it.duration} Days</span>
                       </div>
                     ))}
                  </div>
               </div>

               {p.status === 'Pending' ? (
                 <button 
                  onClick={() => { setSelectedPrescription(p); setShowDispenseModal(true); }}
                  className="w-full mt-8 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-indigo-700"
                 >
                   Launch Fulfilment Protocol
                 </button>
               ) : (
                 <div className="w-full mt-8 py-3 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest text-center border border-emerald-100"><i className="fas fa-check-double mr-2"></i> FULFILLED</div>
               )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'pos' && (
        <div className="grid grid-cols-12 gap-6 animate-fadeIn">
           <div className="col-span-12 lg:col-span-8 space-y-6">
              <div className="bg-white border border-slate-950 p-6 shadow-2xl relative">
                 <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Active Retail POS Terminal</h3>
                    <p className="text-[10px] font-mono text-slate-400 uppercase">SYS_NODE_TERM_01</p>
                 </div>
                 
                 <div className="space-y-4">
                    <div className="relative">
                      <div className="flex items-center space-x-3 bg-slate-50 p-4 border border-slate-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                        <i className="fas fa-barcode text-slate-300 text-xl"></i>
                        <input 
                          type="text" 
                          placeholder="SCAN SKU BARCODE OR ENTER DRUG NAME..." 
                          className="w-full bg-transparent border-none focus:ring-0 text-sm font-black uppercase placeholder:text-slate-300" 
                          value={posSearch}
                          onChange={(e) => setPosSearch(e.target.value)}
                        />
                      </div>
                      
                      {posSearchResults.length > 0 && (
                        <div className="absolute top-full left-0 w-full bg-white border border-slate-200 shadow-2xl z-50 divide-y divide-slate-100 mt-1 max-h-60 overflow-y-auto">
                          {posSearchResults.map(item => (
                            <button key={item.drug_id} onClick={() => addToCart(item)} className="w-full p-4 text-left hover:bg-indigo-50 transition-all flex justify-between items-center group">
                               <div>
                                  <p className="text-xs font-black uppercase text-slate-900">{item.drug_name}</p>
                                  <p className="text-[9px] font-bold text-slate-400 uppercase">{item.form} • In Stock: {item.total_quantity}</p>
                               </div>
                               <span className="text-[10px] font-black text-indigo-600 opacity-0 group-hover:opacity-100">+ CART</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="min-h-[400px] bg-slate-50 border border-slate-100">
                       <table className="w-full text-left">
                          <thead className="bg-slate-950 text-[8px] font-black text-white uppercase tracking-[0.2em] border-b border-slate-100">
                             <tr>
                                <th className="px-4 py-4">Item Identification</th>
                                <th className="px-4 py-4 text-center">Qty</th>
                                <th className="px-4 py-4 text-right">Unit Price</th>
                                <th className="px-4 py-4 text-right">Gross Total</th>
                                <th className="px-4 py-4 text-right">Ops</th>
                             </tr>
                          </thead>
                          <tbody>
                             {posCart.map(it => (
                               <tr key={it.drug_id} className="text-[11px] font-bold text-slate-700 border-b border-slate-100 bg-white">
                                  <td className="px-4 py-4 uppercase font-black">{it.name}</td>
                                  <td className="px-4 py-4 text-center">{it.qty}</td>
                                  <td className="px-4 py-4 text-right">₹{it.price.toFixed(2)}</td>
                                  <td className="px-4 py-4 text-right font-black text-slate-900">₹{it.total.toFixed(2)}</td>
                                  <td className="px-4 py-4 text-right">
                                     <button onClick={() => removeFromCart(it.drug_id)} className="text-slate-300 hover:text-rose-500 transition-colors"><i className="fas fa-trash-alt"></i></button>
                                  </td>
                               </tr>
                             ))}
                             {posCart.length === 0 && (
                               <tr>
                                  <td colSpan={5} className="py-24 text-center">
                                     <i className="fas fa-shopping-basket text-slate-100 text-6xl mb-4"></i>
                                     <p className="text-[10px] font-black uppercase text-slate-300 tracking-[0.3em]">Transaction Buffer Empty</p>
                                  </td>
                               </tr>
                             )}
                          </tbody>
                       </table>
                    </div>
                 </div>
              </div>
           </div>

           <div className="col-span-12 lg:col-span-4 space-y-6">
              <div className="bg-slate-950 p-8 text-white shadow-2xl border-b-8 border-emerald-500 sticky top-24">
                 <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-8 text-center border-b border-white/10 pb-4">Checkout Protocol</h3>
                 
                 <div className="space-y-4 border-b border-white/5 pb-8 mb-8">
                    <div className="flex justify-between text-xs font-bold uppercase"><span className="text-slate-500">Gross Subtotal</span><span className="text-white">₹{cartSubtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between text-xs font-bold uppercase"><span className="text-slate-500">Service Tax (12%)</span><span className="text-white">₹{cartTax.toFixed(2)}</span></div>
                    <div className="flex justify-between text-2xl font-black uppercase pt-6 text-emerald-400 border-t border-white/5"><span>NET TOTAL</span><span>₹{cartTotal.toFixed(2)}</span></div>
                 </div>

                 <div className="space-y-3">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest text-center">Settlement Gateway</p>
                    <div className="grid grid-cols-2 gap-2">
                       <button className="py-5 border border-white/10 text-[10px] font-black uppercase hover:bg-white/5 hover:border-indigo-500 transition-all focus:bg-indigo-600 focus:border-indigo-500"><i className="fas fa-credit-card mr-2"></i> Card / UPI</button>
                       <button className="py-5 border border-white/10 text-[10px] font-black uppercase hover:bg-white/5 hover:border-emerald-500 transition-all focus:bg-emerald-600 focus:border-emerald-500"><i className="fas fa-money-bill-wave mr-2"></i> Liquid Cash</button>
                    </div>
                    <button 
                      onClick={handleCheckout}
                      disabled={posCart.length === 0}
                      className="w-full mt-6 py-5 bg-emerald-600 text-white text-[11px] font-black uppercase tracking-[0.4em] shadow-xl hover:bg-emerald-700 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                    >
                      Authorize Transaction
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'vendors' && (
        <div className="space-y-6 animate-fadeIn">
           <div className="bg-white border border-slate-200 p-5 shadow-sm flex justify-between items-center px-8">
              <div>
                 <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Supply Chain Monitor</h2>
                 <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest">Global Vendor Operations Lifecycle</p>
              </div>
              <button 
                onClick={() => alert("Launching Vendor Requisition Terminal...")}
                className="px-6 py-2.5 bg-rose-600 text-white text-[9px] font-black uppercase tracking-widest shadow-xl"
               >
                 + New Supply Request
               </button>
           </div>

           <div className="bg-white border border-slate-200 shadow-xl overflow-hidden">
              <table className="w-full text-left">
                 <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                    <tr>
                       <th className="px-6 py-4">Ticket ID</th>
                       <th className="px-4 py-4">Vendor Partner</th>
                       <th className="px-4 py-4">Consignment Data</th>
                       <th className="px-4 py-4 text-center">Batch Vol</th>
                       <th className="px-4 py-4">Landed Date</th>
                       <th className="px-6 py-4 text-right">Verification Cycle</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {vendorSupplies.map(sup => (
                       <tr key={sup.supply_id} className="text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-mono text-slate-400">{sup.supply_id}</td>
                          <td className="px-4 py-4 uppercase text-slate-900 font-black">Sun Pharma (V-901)</td>
                          <td className="px-4 py-4 uppercase">{sup.drug_name} • <span className="text-[9px] text-slate-400 font-mono">{sup.batch_number}</span></td>
                          <td className="px-4 py-4 text-center font-black">{sup.quantity_supplied}</td>
                          <td className="px-4 py-4 text-slate-400 uppercase tracking-tighter">{sup.supply_date}</td>
                          <td className="px-6 py-4 text-right">
                             {sup.status === 'Verified' ? (
                               <span className="px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 text-[9px] font-black uppercase tracking-widest">VERIFIED_LIMS</span>
                             ) : (
                               <button 
                                 onClick={() => handleVerifySupply(sup.supply_id)}
                                 className="px-4 py-1.5 bg-white border border-rose-200 text-rose-600 text-[9px] font-black uppercase hover:bg-rose-600 hover:text-white transition-all shadow-md"
                               >
                                 Verify & Admit Stock
                               </button>
                             )}
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {/* MODALS */}
      {showInventoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
           <div className="bg-white w-full max-w-2xl border border-slate-900 shadow-2xl animate-scaleIn">
              <div className="p-3 bg-slate-950 text-white flex justify-between items-center">
                 <h3 className="text-[10px] font-black uppercase tracking-widest">New Drug Master Registration Portal</h3>
                 <button onClick={() => setShowInventoryModal(false)} className="w-8 h-8 hover:bg-slate-800"><i className="fas fa-times"></i></button>
              </div>
              <form onSubmit={handleAddSku} className="p-8 space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Scientific Name / Brand *</label>
                       <input 
                         required 
                         className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase focus:bg-white outline-none transition-all" 
                         value={newSku.name}
                         onChange={e => setNewSku({...newSku, name: e.target.value})}
                       />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Pharmacological Index</label>
                       <select 
                         className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase outline-none"
                         value={newSku.category}
                         onChange={e => setNewSku({...newSku, category: e.target.value})}
                       >
                          <option>Cardiovascular</option>
                          <option>Antibiotic</option>
                          <option>Anti-diabetic</option>
                          <option>Analgesic</option>
                       </select>
                    </div>
                 </div>
                 <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Dosage Form</label>
                       <select 
                         className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase outline-none"
                         value={newSku.form}
                         onChange={e => setNewSku({...newSku, form: e.target.value as any})}
                       >
                          <option>Tablet</option>
                          <option>Capsule</option>
                          <option>Syrup</option>
                          <option>Injection</option>
                       </select>
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Critical Threshold</label>
                       <input 
                         type="number" 
                         className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black outline-none" 
                         value={newSku.reorder}
                         onChange={e => setNewSku({...newSku, reorder: parseInt(e.target.value)})}
                       />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-slate-400 uppercase">Warehouse Cell</label>
                       <input 
                         className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs font-black uppercase outline-none" 
                         value={newSku.location}
                         onChange={e => setNewSku({...newSku, location: e.target.value})}
                       />
                    </div>
                 </div>
                 
                 <div className="p-4 bg-slate-50 border border-dashed border-slate-200 text-[9px] font-black text-slate-400 uppercase text-center tracking-widest">
                    LIMS ALERT: Batch and price data must be associated via Vendor Supply Cycle verification.
                 </div>

                 <div className="flex space-x-2 pt-4">
                    <button type="button" onClick={() => setShowInventoryModal(false)} className="flex-1 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase hover:bg-slate-50">Abort Registry</button>
                    <button type="submit" className="flex-1 py-3 bg-slate-950 text-white text-[10px] font-black uppercase shadow-xl hover:bg-indigo-600 transition-all">Authorize Master Entry</button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {showDispenseModal && selectedPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
           <div className="bg-white w-full max-w-4xl border border-slate-900 shadow-2xl flex flex-col animate-scaleIn">
              <div className="p-3 bg-indigo-950 text-white flex justify-between items-center">
                 <h3 className="text-[10px] font-black uppercase tracking-widest">Electronic Fulfilment Terminal: {selectedPrescription.id}</h3>
                 <button onClick={() => setShowDispenseModal(false)} className="w-8 h-8 hover:bg-indigo-800"><i className="fas fa-times"></i></button>
              </div>
              
              <div className="p-0 overflow-y-auto max-h-[70vh]">
                 <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                       <tr>
                          <th className="px-6 py-5">Drug Master Name</th>
                          <th className="px-4 py-5 text-center">Dosage Cycle</th>
                          <th className="px-4 py-5 text-center">Fulfil Vol</th>
                          <th className="px-4 py-5">Batch Allocation</th>
                          <th className="px-6 py-5 text-right">Integrity Status</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                       {selectedPrescription.items.map((it, idx) => (
                         <tr key={idx} className="hover:bg-slate-50">
                            <td className="px-6 py-4">
                               <p className="font-black text-slate-900 uppercase tracking-tight">{it.drug}</p>
                               <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{it.route} • {it.dosage}</p>
                            </td>
                            <td className="px-4 py-4 text-center font-black text-slate-700">{it.frequency}</td>
                            <td className="px-4 py-4 text-center font-black text-slate-900">{it.duration} UNIT</td>
                            <td className="px-4 py-4">
                               <select className="bg-white border border-slate-200 text-[10px] font-black p-1.5 uppercase outline-none focus:border-indigo-500">
                                  <option>BN-AUTO (FEFO)</option>
                                  <option>BN-EMERGENCY</option>
                               </select>
                            </td>
                            <td className="px-6 py-4 text-right">
                               <span className="text-emerald-500"><i className="fas fa-check-double"></i></span>
                            </td>
                         </tr>
                       ))}
                    </tbody>
                 </table>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end space-x-2">
                 <button onClick={() => setShowDispenseModal(false)} className="px-6 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-100">Abort Fulfillment</button>
                 <button 
                  onClick={handleDispense}
                  className="px-10 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase shadow-xl tracking-[0.2em] hover:bg-indigo-700 transition-all"
                 >
                   Confirm Dispense & Bill
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default PharmacyModule;
