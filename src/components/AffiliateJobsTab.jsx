import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Package } from 'lucide-react';
import {
  AFFILIATE_PLATFORMS,
  SAMPLE_STATUSES,
  daysUntil,
  formatThaiDate,
  offsetDate,
} from '../data/initialData';

export default function AffiliateJobsTab({
  affiliateJobs,
  onAdd,
  onUpdateStatus,
  onDelete,
}) {
  const [form, setForm] = useState({
    productName: '',
    platform: 'TikTok Shop',
    status: 'ขอตัวอย่างฟรี (Sample)',
    commissionRate: 12,
    dueDate: offsetDate(5),
    note: '',
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.productName.trim()) return;
    onAdd({
      ...form,
      id: `aj-${Date.now()}`,
      commissionRate: Number(form.commissionRate || 0),
    });
    setForm((f) => ({ ...f, productName: '', note: '' }));
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AffiliateJobs — คิวถ่าย Sample</h1>
          <p className="page-subtitle">
            แยกตารางงานขอตัวอย่างฟรี-ปักตะกร้าออกจากงานรีวิว เพื่อไม่ให้ตกหล่น
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">
          <span>เพิ่มคิวสินค้า Sample ใหม่</span>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label>ชื่อสินค้า *</label>
              <input
                className="input"
                placeholder="เช่น เซรั่มกันแดด SPF50"
                value={form.productName}
                onChange={(e) => setForm({ ...form, productName: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>แพลตฟอร์ม</label>
              <select
                className="select"
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
              >
                {AFFILIATE_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>สถานะ</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {SAMPLE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>ค่าคอมฯ (%) &amp; กำหนดลงคลิป</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input"
                  style={{ width: 95 }}
                  value={form.commissionRate}
                  onChange={(e) => setForm({ ...form, commissionRate: e.target.value })}
                  title="ค่าคอมฯ %"
                />
                <input
                  type="date"
                  className="input"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </div>
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>หมายเหตุ</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  placeholder="เช่น ขอตัวอย่างฟรี (Sample) • คลิปสั้น 30 วิ"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                />
                <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                  <Plus size={16} /> เพิ่มคิว
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      <div className="grid-3">
        {affiliateJobs.map((item) => {
          const d = daysUntil(item.dueDate);
          const isDone = item.status === 'ปักตะกร้าแล้ว';
          return (
            <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Package size={18} color="var(--primary)" />
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{item.productName}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => onDelete(item.id)}
                  title="ลบ"
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <span className="badge badge-neutral">{item.platform}</span>
                <span className="badge badge-butter">ค่าคอมฯ {item.commissionRate}%</span>
                {!isDone && d !== null && (
                  <span className={`badge ${d <= 1 ? 'badge-coral' : 'badge-amber'}`}>
                    {d < 0 ? `เลยกำหนด ${Math.abs(d)} วัน` : d === 0 ? 'วันนี้!' : `เหลือ ${d} วัน`}
                  </span>
                )}
              </div>

              {item.note && (
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{item.note}</div>
              )}

              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                กำหนด: {formatThaiDate(item.dueDate)}
              </div>

              <div style={{ marginTop: 'auto', paddingTop: 8, borderTop: '1px solid var(--border)', display: 'flex', gap: 8, alignItems: 'center' }}>
                <select
                  className="select"
                  style={{ flex: 1 }}
                  value={item.status}
                  onChange={(e) => onUpdateStatus(item.id, e.target.value)}
                >
                  {SAMPLE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {isDone && (
                  <span className="badge badge-mint">
                    <CheckCircle2 size={13} /> เสร็จแล้ว
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
