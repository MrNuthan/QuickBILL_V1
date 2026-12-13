import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';
import { PageHeader, StatusIndicator, Surface, SurfaceHeader } from '../../components/common/DesignSystem';
import { Employee } from '../../types';

const ROLES: Employee['role'][] = ['Floor Captain', 'Bartender', 'Cashier', 'Senior Cashier', 'Manager'];

/** New steward entry: add a steward / cashier who can sign in to the billing counter with a PIN. */
export const StewardEntryPage: React.FC = () => {
  const { activeBusiness, employees, addEmployee, updateEmployee, notify } = useApp();
  const list = employees.filter((e) => e.businessId === activeBusiness.id);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Employee['role']>('Floor Captain');
  const [pin, setPin] = useState('');
  const [salary, setSalary] = useState('');
  const [shift, setShift] = useState<Employee['shiftPreference']>('Evening');

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!/^\d{4}$/.test(pin)) {
      notify('PIN must be 4 digits.', 'error');
      return;
    }
    if (list.some((x) => x.pin === pin && x.status === 'active')) {
      notify('That PIN is already used by another steward.', 'error');
      return;
    }
    addEmployee({
      businessId: activeBusiness.id,
      name: name.trim(),
      role,
      phone: phone.trim(),
      pin,
      status: 'active',
      maxDiscountPercent: 0,
      canCancelBill: false,
      canAllowCredit: false,
      shiftPreference: shift,
      monthlySalary: Number(salary) || 0,
    });
    setName('');
    setPhone('');
    setPin('');
    setSalary('');
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader title="New Steward Entry" eyebrow={activeBusiness.name} description="Add a steward or cashier and give them a 4-digit billing PIN." />

      <Surface>
        <SurfaceHeader title="Steward details" />
        <form onSubmit={save} className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="qb-form-label mb-1">Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="qb-input w-full px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="qb-form-label mb-1">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className="qb-input w-full px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="qb-form-label mb-1">Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value as Employee['role'])} className="qb-input w-full px-3 py-2 text-xs">
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="qb-form-label mb-1">Billing PIN (4 digits)</label>
            <input required value={pin} maxLength={4} inputMode="numeric" onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} className="qb-input w-full px-3 py-2 text-xs font-mono" />
          </div>
          <div>
            <label className="qb-form-label mb-1">Monthly salary (₹)</label>
            <input type="number" min="0" value={salary} onChange={(e) => setSalary(e.target.value)} className="qb-input w-full px-3 py-2 text-xs font-mono" />
          </div>
          <div>
            <label className="qb-form-label mb-1">Shift</label>
            <select value={shift} onChange={(e) => setShift(e.target.value as Employee['shiftPreference'])} className="qb-input w-full px-3 py-2 text-xs">
              <option>Morning</option>
              <option>Evening</option>
              <option>Night</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <button type="submit" className="qb-press inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white">
              <UserPlus className="w-3.5 h-3.5" /> Save steward
            </button>
          </div>
        </form>
      </Surface>

      <Surface>
        <SurfaceHeader title="Stewards & staff" subtitle={`${list.length} registered`} />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]">
                <th className="py-2.5 px-4">Name</th>
                <th className="py-2.5 px-4 hidden sm:table-cell">Role</th>
                <th className="py-2.5 px-4 hidden md:table-cell">Phone</th>
                <th className="py-2.5 px-4 text-right hidden md:table-cell">Salary</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE7] dark:divide-[#211F27]">
              {list.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors">
                  <td className="py-2.5 px-4 font-medium">{s.name}</td>
                  <td className="py-2.5 px-4 hidden sm:table-cell">{s.role}</td>
                  <td className="py-2.5 px-4 hidden md:table-cell font-mono">{s.phone || '—'}</td>
                  <td className="py-2.5 px-4 text-right font-mono hidden md:table-cell">{formatINR(s.monthlySalary)}</td>
                  <td className="py-2.5 px-4"><StatusIndicator tone={s.status === 'active' ? 'success' : 'neutral'} label={s.status === 'active' ? 'Active' : 'Inactive'} /></td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => updateEmployee(s.id, { status: s.status === 'active' ? 'inactive' : 'active' })}
                      className="text-wine-700 dark:text-[#E59CB4] font-medium hover:underline"
                    >
                      {s.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
};
