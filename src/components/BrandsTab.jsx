import React, { useMemo, useState } from 'react';
import { Plus, Star, Trash2, Building2 } from 'lucide-react';
import { calcWht, formatTHB } from '../data/initialData';

export default function BrandsTab({ brands, paidJobs, onSaveBrand, onDeleteBrand }) {
  const [form, setForm] = useState({
    name: '',
    companyName: '',
    taxId: '',
    address: '',
    contact: '',
    creditDays: 30,
    rating: 5,
    paymentTag: 'จ่ายไว',
  });

  const brandStats = useMemo(() => {
    const map = {};
    paidJobs.forEach((j) => {
      if (!map[j.brand]) map[j.brand] = { count: 0, total: 0 };
      map[j.brand].count += 1;
      map[j.brand].total += calcWht(j.grossAmount, j.hasWht3).net;
    });
    return map;
  }, [paidJobs]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSaveBrand({
      ...form,
      id: `br-${Date.now()}`,
      creditDays: Number(form.creditDays || 30),
      rating: Number(form.rating || 5),
    });
    setForm({
      name: '',
      companyName: '',
      taxId: '',
      address: '',
      contact: '',
      creditDays: 30,
      rating: 5,
      paymentTag: 'จ่ายไว',
    });
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Brands CRM — ประวัติแบรนด์ &amp; ให้ดาว</h1>
          <p className="page-subtitle">
            เก็บข้อมูลบริษัท เลขภาษี ที่อยู่ออกบิล เครดิตวันจ่ายเงิน และให้ดาวความน่าเชื่อถือแบรนด์
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-title">เพิ่มแบรนด์ / เอเจนซี่ใหม่</div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label>ชื่อแบรนด์ *</label>
              <input
                className="input"
                placeholder="เช่น GlowLab"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>ชื่อบริษัท / นิติบุคคล (สำหรับออกใบวางบิล)</label>
              <input
                className="input"
                placeholder="บริษัท ... จำกัด"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>เลขประจำตัวผู้เสียภาษี</label>
              <input
                className="input"
                placeholder="01055XXXXXXXX"
                value={form.taxId}
                onChange={(e) => setForm({ ...form, taxId: e.target.value })}
              />
            </div>
            <div className="field">
              <label>ผู้ติดต่อ / LINE / เบอร์โทร</label>
              <input
                className="input"
                placeholder="คุณแพรว 089-XXX-XXXX"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
              />
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>ที่อยู่ออกใบวางบิล</label>
              <input
                className="input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="field">
              <label>เครดิตจ่ายเงิน (วัน) &amp; แท็ก</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="number"
                  className="input"
                  style={{ width: 100 }}
                  value={form.creditDays}
                  onChange={(e) => setForm({ ...form, creditDays: e.target.value })}
                />
                <select
                  className="select"
                  value={form.paymentTag}
                  onChange={(e) => setForm({ ...form, paymentTag: e.target.value })}
                >
                  <option value="จ่ายไว">จ่ายไว</option>
                  <option value="ตรงเวลา">ตรงเวลา</option>
                  <option value="ต้องทวง">ต้องทวง</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>ให้ดาวแบรนด์ (1-5)</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <select
                  className="select"
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} ดาว
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                  <Plus size={16} /> บันทึกแบรนด์
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      <div className="grid-2">
        {brands.map((b) => {
          const st = brandStats[b.name] || { count: 0, total: 0 };
          return (
            <div key={b.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Building2 size={18} color="var(--primary)" />
                    <span style={{ fontWeight: 700, fontSize: 16 }}>{b.name}</span>
                    <span
                      className={`badge ${
                        b.paymentTag === 'จ่ายไว'
                          ? 'badge-mint'
                          : b.paymentTag === 'ตรงเวลา'
                          ? 'badge-butter'
                          : 'badge-coral'
                      }`}
                    >
                      {b.paymentTag}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                    {b.companyName || '-'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => onDeleteBrand(b.id)}
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={16}
                    fill={n <= b.rating ? '#F5C46B' : 'none'}
                    color={n <= b.rating ? '#F5C46B' : '#CBD5E1'}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSaveBrand({ ...b, rating: n })}
                  />
                ))}
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)', marginLeft: 6 }}>
                  เครดิต {b.creditDays} วัน
                </span>
              </div>

              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                <div>เลขภาษี: {b.taxId || '-'}</div>
                <div>ที่อยู่: {b.address || '-'}</div>
                <div>ผู้ติดต่อ: {b.contact || '-'}</div>
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 10,
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <span>ร่วมงานแล้ว {st.count} งาน</span>
                <span style={{ color: 'var(--primary)' }}>ยอดรวม {formatTHB(st.total)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
