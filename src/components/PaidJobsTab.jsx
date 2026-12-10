import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Edit3, Sparkles, X } from 'lucide-react';
import {
  JOB_STATUSES,
  PLATFORMS,
  calcWht,
  daysUntil,
  formatTHB,
  formatThaiDate,
  offsetDate,
} from '../data/initialData';

const EMPTY_JOB = {
  code: '',
  brand: '',
  campaign: '',
  platform: 'TikTok',
  status: 'กำลังถ่าย',
  draftDate: offsetDate(3),
  postDate: offsetDate(7),
  grossAmount: 10000,
  hasWht3: true,
  payDueDate: offsetDate(21),
  isPaid: false,
  has50Tawi: false,
};

export default function PaidJobsTab({
  paidJobs,
  brands,
  initialFilter,
  onClearFilter,
  onSaveJob,
  onDeleteJob,
  onToggleField,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [alertFilter, setAlertFilter] = useState(initialFilter || 'all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);

  const filtered = useMemo(() => {
    return paidJobs.filter((j) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !`${j.code} ${j.brand} ${j.campaign}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && j.status !== statusFilter) return false;
      if (platformFilter !== 'all' && j.platform !== platformFilter) return false;

      const isNotHired =
        j.status === 'TBC' || j.status === 'Barther' || j.status === 'ไม่รับงาน';
      if (alertFilter === 'overdue') {
        if (isNotHired) return false;
        const d = daysUntil(j.payDueDate);
        if (j.isPaid || d === null || d >= 0) return false;
      } else if (alertFilter === 'urgent') {
        if (isNotHired || j.status === 'ลงคลิปแล้ว' || j.status === 'CONFIRM') return false;
        const dPost = daysUntil(j.postDate);
        const dDraft = daysUntil(j.draftDate);
        if (!((dPost !== null && dPost <= 3) || (dDraft !== null && dDraft <= 2)))
          return false;
      } else if (alertFilter === 'wht50') {
        if (!(j.hasWht3 && !j.has50Tawi)) return false;
      }
      return true;
    });
  }, [paidJobs, search, statusFilter, platformFilter, alertFilter]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, j) => {
        const isNotHired =
          j.status === 'TBC' || j.status === 'Barther' || j.status === 'ไม่รับงาน';
        if (isNotHired && !j.isPaid) return acc;
        const { gross, wht, net } = calcWht(j.grossAmount, j.hasWht3);
        acc.gross += gross;
        acc.wht += wht;
        acc.net += net;
        if (!j.isPaid) acc.unpaid += net;
        return acc;
      },
      { gross: 0, wht: 0, net: 0, unpaid: 0 }
    );
  }, [filtered]);

  function openNew() {
    const nextNum = String(paidJobs.length + 1).padStart(2, '0');
    const ym = new Date().toISOString().slice(2, 7).replace('-', '');
    setEditing(null);
    setForm({ ...EMPTY_JOB, code: `PJ-${ym}-${nextNum}` });
    setModalOpen(true);
  }

  function openEdit(job) {
    setEditing(job.id);
    setForm({ ...job });
    setModalOpen(true);
  }

  function handleGenCode() {
    const ym = new Date().toISOString().slice(2, 7).replace('-', '');
    const rand = String(Math.floor(10 + Math.random() * 89));
    setForm((f) => ({ ...f, code: `PJ-${ym}-${rand}` }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.brand.trim()) return;
    onSaveJob({
      ...form,
      id: editing || `pj-${Date.now()}`,
      grossAmount: Number(form.grossAmount || 0),
    });
    setModalOpen(false);
  }

  function renderCountdown(job) {
    if (job.status === 'ลงคลิปแล้ว' || job.status === 'CONFIRM') {
      return <span className="badge badge-mint">{job.status === 'CONFIRM' ? 'คอนเฟิร์มแล้ว' : 'ลงคลิปแล้ว'}</span>;
    }
    if (job.status === 'TBC') {
      return <span className="badge badge-butter">รอติดต่อกลับ</span>;
    }
    if (job.status === 'ไม่รับงาน' || job.status === 'Barther') {
      return <span className="badge badge-neutral">{job.status}</span>;
    }
    const d = daysUntil(job.postDate);
    if (d === null) return '-';
    if (d < 0) return <span className="badge badge-coral">เลยกำหนด {Math.abs(d)} วัน</span>;
    if (d === 0) return <span className="badge badge-coral">ลงคลิปวันนี้!</span>;
    if (d <= 3) return <span className="badge badge-amber">เหลือ {d} วัน</span>;
    return <span className="badge badge-butter">เหลือ {d} วัน</span>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">PaidJob — งานจ้างรีวิว</h1>
          <p className="page-subtitle">
            คุมเดดไลน์ส่งดราฟต์/ลงคลิป คำนวณหัก ณ ที่จ่าย 3% อัตโนมัติ และเช็กใบ 50 ทวิ
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={16} /> เพิ่มงานรีวิวใหม่
        </button>
      </div>

      {/* Quick Summary */}
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="kpi-card">
          <div className="kpi-label">ยอดจ้างรวม (ก่อนหัก)</div>
          <div className="kpi-value">{formatTHB(summary.gross)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">ภาษีหัก ณ ที่จ่าย 3%</div>
          <div className="kpi-value">{formatTHB(summary.wht)}</div>
        </div>
        <div className="kpi-card accent-mint">
          <div className="kpi-label">ยอดสุทธิ (Net)</div>
          <div className="kpi-value" style={{ color: 'var(--mint-dark)' }}>
            {formatTHB(summary.net)}
          </div>
        </div>
        <div className="kpi-card accent-amber">
          <div className="kpi-label">รอโอน / ค้างรับ</div>
          <div className="kpi-value" style={{ color: '#936108' }}>
            {formatTHB(summary.unpaid)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="ค้นหารหัส, แบรนด์, ชื่อแคมเปญ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">ทุกสถานะงาน</option>
            {JOB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: 'auto' }}
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
          >
            <option value="all">ทุกแพลตฟอร์ม</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: 'auto' }}
            value={alertFilter}
            onChange={(e) => {
              setAlertFilter(e.target.value);
              if (onClearFilter) onClearFilter();
            }}
          >
            <option value="all">ทั้งหมด (ไม่กรองแจ้งเตือน)</option>
            <option value="overdue">ทวงเงินด่วน (เกินกำหนดจ่าย)</option>
            <option value="urgent">เดดไลน์ด่วน (ภายใน 3 วัน)</option>
            <option value="wht50">รอรับใบ 50 ทวิ</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัส</th>
                <th>แบรนด์ / แคมเปญ</th>
                <th>แพลตฟอร์ม</th>
                <th>สถานะงาน</th>
                <th>เตือนลงคลิป</th>
                <th>ยอดสุทธิ</th>
                <th>หัก 3%</th>
                <th>รับเงินแล้ว</th>
                <th>รับ 50 ทวิ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    ไม่พบรายการงานตามเงื่อนไขที่เลือก
                  </td>
                </tr>
              ) : (
                filtered.map((job) => {
                  const { net, wht } = calcWht(job.grossAmount, job.hasWht3);
                  return (
                    <tr key={job.id}>
                      <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{job.code}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{job.brand}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {job.campaign}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-neutral">{job.platform}</span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            job.status === 'ลงคลิปแล้ว'
                              ? 'badge-mint'
                              : job.status === 'ส่งดราฟต์รอตรวจ'
                              ? 'badge-amber'
                              : 'badge-butter'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td>
                        <div>{renderCountdown(job)}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                          {formatThaiDate(job.postDate)}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{formatTHB(net)}</div>
                        {job.hasWht3 && (
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            หัก 3%: {formatTHB(wht)}
                          </div>
                        )}
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={job.hasWht3}
                          onChange={() => onToggleField(job.id, 'hasWht3')}
                          aria-label="หัก ณ ที่จ่าย 3%"
                        />
                      </td>
                      <td>
                        {job.status === 'TBC' ? (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            ยังไม่จ้าง (รอติดต่อกลับ)
                          </span>
                        ) : job.status === 'Barther' || job.status === 'ไม่รับงาน' ? (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>-</span>
                        ) : (
                          <label className="checkbox-inline">
                            <input
                              type="checkbox"
                              checked={job.isPaid}
                              onChange={() => onToggleField(job.id, 'isPaid')}
                            />
                            <span style={{ fontSize: 12 }}>
                              {job.isPaid ? 'รับแล้ว' : formatThaiDate(job.payDueDate)}
                            </span>
                          </label>
                        )}
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={job.has50Tawi}
                          disabled={!job.hasWht3}
                          onChange={() => onToggleField(job.id, 'has50Tawi')}
                          aria-label="รับ 50 ทวิ"
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => openEdit(job)}
                            title="แก้ไข"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => onDeleteJob(job.id)}
                            title="ลบ"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editing ? 'แก้ไขงานรีวิว' : 'เพิ่มงานรีวิวใหม่'}
              </h2>
              <button type="button" className="btn btn-sm" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="field">
                  <label>รหัสงาน</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      className="input"
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={handleGenCode}
                      title="Gen Code"
                    >
                      <Sparkles size={14} /> Gen
                    </button>
                  </div>
                </div>
                <div className="field">
                  <label>แบรนด์ *</label>
                  <input
                    className="input"
                    list="brand-suggestions"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="เช่น GlowLab"
                    required
                  />
                  <datalist id="brand-suggestions">
                    {brands.map((b) => (
                      <option key={b.id} value={b.name} />
                    ))}
                  </datalist>
                </div>
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>ชื่อแคมเปญ / รายละเอียด</label>
                  <input
                    className="input"
                    value={form.campaign}
                    onChange={(e) => setForm({ ...form, campaign: e.target.value })}
                    placeholder="เช่น คลิปรีวิวสินค้า 60 วินาที"
                  />
                </div>
                <div className="field">
                  <label>แพลตฟอร์ม</label>
                  <select
                    className="select"
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>สถานะงาน</label>
                  <select
                    className="select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    {JOB_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>วันส่งดราฟต์</label>
                  <input
                    type="date"
                    className="input"
                    value={form.draftDate}
                    onChange={(e) => setForm({ ...form, draftDate: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>วันลงคลิป</label>
                  <input
                    type="date"
                    className="input"
                    value={form.postDate}
                    onChange={(e) => setForm({ ...form, postDate: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>ค่าจ้างก่อนหักภาษี (บาท)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.grossAmount}
                    onChange={(e) => setForm({ ...form, grossAmount: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>วันกำหนดจ่ายเงิน (เครดิต)</label>
                  <input
                    type="date"
                    className="input"
                    value={form.payDueDate}
                    onChange={(e) => setForm({ ...form, payDueDate: e.target.value })}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 16,
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--surface-muted)',
                }}
              >
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={form.hasWht3}
                    onChange={(e) => setForm({ ...form, hasWht3: e.target.checked })}
                  />
                  หัก ณ ที่จ่าย 3% (สุทธิ{' '}
                  {formatTHB(calcWht(form.grossAmount, form.hasWht3).net)})
                </label>
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={form.isPaid}
                    onChange={(e) => setForm({ ...form, isPaid: e.target.checked })}
                  />
                  รับเงินแล้ว
                </label>
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={form.has50Tawi}
                    onChange={(e) => setForm({ ...form, has50Tawi: e.target.checked })}
                  />
                  ได้รับใบ 50 ทวิแล้ว
                </label>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 8,
                  marginTop: 18,
                }}
              >
                <button type="button" className="btn" onClick={() => setModalOpen(false)}>
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary">
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
