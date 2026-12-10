import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AFFILIATE_PLATFORMS, formatTHB } from '../data/initialData';

export default function AffiliateEarningsTab({
  affiliateEarnings,
  onAdd,
  onDelete,
}) {
  const [form, setForm] = useState({
    month: new Date().toISOString().slice(0, 7),
    platform: 'Shopee',
    amount: '',
  });

  const totalsByPlatform = useMemo(() => {
    const map = { Shopee: 0, 'TikTok Shop': 0, Lazada: 0 };
    affiliateEarnings.forEach((e) => {
      map[e.platform] = (map[e.platform] || 0) + Number(e.amount || 0);
    });
    return map;
  }, [affiliateEarnings]);

  const grandTotal = Object.values(totalsByPlatform).reduce((a, b) => a + b, 0);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.amount) return;
    onAdd({
      ...form,
      id: `ae-${Date.now()}`,
      amount: Number(form.amount),
    });
    setForm((f) => ({ ...f, amount: '' }));
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Affiliate — สรุปยอดค่าคอมฯ</h1>
          <p className="page-subtitle">
            บันทึกค่าคอมมิชชันรายเดือนจาก Shopee, TikTok Shop, Lazada เพื่อรวมเข้า Dashboard อัตโนมัติ
          </p>
        </div>
        <div className="badge badge-mint" style={{ fontSize: 14, padding: '8px 14px' }}>
          รวมทั้งหมด {formatTHB(grandTotal)}
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: 16 }}>
        <div className="kpi-card accent-amber">
          <div className="kpi-label">Shopee Affiliate</div>
          <div className="kpi-value">{formatTHB(totalsByPlatform['Shopee'])}</div>
        </div>
        <div className="kpi-card accent-mint">
          <div className="kpi-label">TikTok Shop</div>
          <div className="kpi-value" style={{ color: 'var(--mint-dark)' }}>
            {formatTHB(totalsByPlatform['TikTok Shop'])}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Lazada</div>
          <div className="kpi-value">{formatTHB(totalsByPlatform['Lazada'])}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">บันทึกยอดค่าคอมฯ รายเดือน</div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <input
            type="month"
            className="input"
            style={{ width: 'auto' }}
            value={form.month}
            onChange={(e) => setForm({ ...form, month: e.target.value })}
            required
          />
          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            value={form.platform}
            onChange={(e) => setForm({ ...form, platform: e.target.value })}
          >
            {AFFILIATE_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            step="0.01"
            className="input"
            style={{ flex: '1 1 160px' }}
            placeholder="ยอดค่าคอมฯ (บาท)"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> เพิ่มยอด
          </button>
        </form>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>เดือน</th>
                <th>แพลตฟอร์ม</th>
                <th>ยอดค่าคอมฯ</th>
                <th style={{ width: 80 }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {[...affiliateEarnings]
                .sort((a, b) => b.month.localeCompare(a.month))
                .map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontWeight: 600 }}>{row.month}</td>
                    <td>
                      <span className="badge badge-neutral">{row.platform}</span>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--mint-dark)' }}>
                      {formatTHB(row.amount)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => onDelete(row.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
