import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Edit3, Sparkles, X, CheckCircle2 } from 'lucide-react';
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
  status: 'TBC',
  contactDate: new Date().toISOString().slice(0, 10),
  draftDate: '',
  postDate: '',
  grossAmount: 4000,
  hasWht3: false,
  payDueDate: '',
  isPaid: false,
  has50Tawi: false,
};

function isInquiryOrClosed(status) {
  return status === 'TBC' || status === 'Barther' || status === 'ไม่รับงาน';
}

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
  const [viewTab, setViewTab] = useState('all'); // 'all' | 'tbc' | 'confirmed' | 'other'
  const [statusFilter, setStatusFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [alertFilter, setAlertFilter] = useState(initialFilter || 'all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);

  const counts = useMemo(() => {
    let tbc = 0;
    let confirmed = 0;
    let barther = 0;
    let declined = 0;
    let tbcValue = 0;

    paidJobs.forEach((j) => {
      if (j.status === 'TBC') {
        tbc += 1;
        tbcValue += Number(j.grossAmount || 0);
      } else if (j.status === 'Barther') {
        barther += 1;
      } else if (j.status === 'ไม่รับงาน') {
        declined += 1;
      } else {
        confirmed += 1;
      }
    });

    return {
      all: paidJobs.length,
      tbc,
      confirmed,
      barther,
      other: barther + declined,
      tbcValue,
    };
  }, [paidJobs]);

  const filtered = useMemo(() => {
    return paidJobs.filter((j) => {
      if (viewTab === 'tbc' && j.status !== 'TBC') return false;
      if (viewTab === 'confirmed' && isInquiryOrClosed(j.status)) return false;
      if (viewTab === 'other' && j.status !== 'Barther' && j.status !== 'ไม่รับงาน')
        return false;

      const q = search.trim().toLowerCase();
      if (q && !`${j.code} ${j.brand} ${j.campaign}`.toLowerCase().includes(q)) {
        return false;
      }
      if (statusFilter !== 'all' && j.status !== statusFilter) return false;
      if (platformFilter !== 'all' && j.platform !== platformFilter) return false;

      const notHired = isInquiryOrClosed(j.status);
      if (alertFilter === 'overdue') {
        if (notHired) return false;
        const d = daysUntil(j.payDueDate);
        if (j.isPaid || d === null || d >= 0) return false;
      } else if (alertFilter === 'urgent') {
        if (notHired || j.status === 'ลงคลิปแล้ว' || j.status === 'CONFIRM') return false;
        const dPost = daysUntil(j.postDate);
        const dDraft = daysUntil(j.draftDate);
        if (!((dPost !== null && dPost <= 3) || (dDraft !== null && dDraft <= 2)))
          return false;
      } else if (alertFilter === 'wht50') {
        if (!(j.hasWht3 && !j.has50Tawi)) return false;
      }
      return true;
    });
  }, [paidJobs, viewTab, search, statusFilter, platformFilter, alertFilter]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, j) => {
        if (isInquiryOrClosed(j.status) && !j.isPaid) return acc;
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
    setForm({
      ...EMPTY_JOB,
      code: `TTM-${ym}-${nextNum}`,
      contactDate: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  }

  function openEdit(job) {
    setEditing(job.id);
    setForm({ ...job, contactDate: job.contactDate || job.postDate || '' });
    setModalOpen(true);
  }

  function openConfirmModal(job) {
    setEditing(job.id);
    setForm({
      ...job,
      status: 'CONFIRM',
      contactDate: job.contactDate || job.postDate || '',
      draftDate: job.draftDate || offsetDate(3),
      postDate: job.postDate || offsetDate(7),
      payDueDate: job.payDueDate || offsetDate(30),
    });
    setModalOpen(true);
  }

  function handleGenCode() {
    const ym = new Date().toISOString().slice(2, 7).replace('-', '');
    const rand = String(Math.floor(10 + Math.random() * 89));
    setForm((f) => ({ ...f, code: `TTM-${ym}-${rand}` }));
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

  function renderScheduleCell(job) {
    if (job.status === 'TBC') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
          <span className="badge badge-butter">รอติดต่อกลับ</span>
          <button
            type="button"
            className="btn btn-sm btn-mint"
            style={{ padding: '2px 8px', fontSize: 11.5 }}
            onClick={() => openConfirmModal(job)}
          >
            <CheckCircle2 size={12} /> คอนเฟิร์มจ้าง
          </button>
        </div>
      );
    }
    if (job.status === 'Barther') {
      return <span className="badge badge-neutral">แลกสินค้า (ไม่ได้รับ)</span>;
    }
    if (job.status === 'ไม่รับงาน') {
      return <span className="badge badge-neutral">ไม่รับงาน</span>;
    }
    if (job.status === 'ลงคลิปแล้ว' || job.status === 'CONFIRM') {
      return (
        <div>
          <span className="badge badge-mint">
            {job.status === 'CONFIRM' ? 'คอนเฟิร์มแล้ว' : 'ลงคลิปแล้ว'}
          </span>
          {job.postDate && (
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
              ลงคลิป: {formatThaiDate(job.postDate)}
            </div>
          )}
        </div>
      );
    }
    const d = daysUntil(job.postDate);
    return (
      <div>
        {d === null ? (
          <span className="badge badge-neutral">ยังไม่กำหนดวัน</span>
        ) : d < 0 ? (
          <span className="badge badge-coral">เลยกำหนด {Math.abs(d)} วัน</span>
        ) : d === 0 ? (
          <span className="badge badge-coral">ลงคลิปวันนี้!</span>
        ) : d <= 3 ? (
          <span className="badge badge-amber">เหลือ {d} วัน</span>
        ) : (
          <span className="badge badge-butter">เหลือ {d} วัน</span>
        )}
        {job.postDate && (
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
            {formatThaiDate(job.postDate)}
          </div>
        )}
      </div>
    );
  }

  const formIsNotHired = isInquiryOrClosed(form.status);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">PaidJob — ติดตามดีลลูกค้า &amp; งานจ้างรีวิว</h1>
          <p className="page-subtitle">
            เก็บสถิติลูกค้าที่ติดต่อมา (TBC) ตั้งแต่วันแรก และเปลี่ยนเป็น CONFIRM เพื่อคุมเดดไลน์ &amp; การเงินเมื่อตกลงจ้าง
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={16} /> บันทึกลูกค้าติดต่อ / งานใหม่
        </button>
      </div>

      {/* Lead + Finance Summary */}
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="kpi-card">
          <div className="kpi-label">ลูกค้าติดต่อมาทั้งหมด</div>
          <div className="kpi-value">{counts.all} เจ้า</div>
          <div className="kpi-sub">
            ปิดดีล {counts.confirmed} • รอตอบ {counts.tbc} • Barther {counts.barther}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">มูลค่าดีลรอตอบ (TBC)</div>
          <div className="kpi-value">{formatTHB(counts.tbcValue)}</div>
          <div className="kpi-sub">ยังไม่นับเป็นรายได้จริง</div>
        </div>
        <div className="kpi-card accent-mint">
          <div className="kpi-label">ยอดคอนเฟิร์มสุทธิ</div>
          <div className="kpi-value" style={{ color: 'var(--mint-dark)' }}>
            {formatTHB(summary.net)}
          </div>
          <div className="kpi-sub">หัก 3% รวม {formatTHB(summary.wht)}</div>
        </div>
        <div className="kpi-card accent-amber">
          <div className="kpi-label">รอโอน / ค้างรับ (เฉพาะงานจ้าง)</div>
          <div className="kpi-value" style={{ color: '#936108' }}>
            {formatTHB(summary.unpaid)}
          </div>
          <div className="kpi-sub">ไม่รวมดีล TBC ที่ยังไม่จ้าง</div>
        </div>
      </div>

      {/* Pipeline Sub-Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        <button
          type="button"
          className={`btn ${viewTab === 'all' ? 'btn-primary' : ''}`}
          onClick={() => setViewTab('all')}
        >
          ทั้งหมด ({counts.all})
        </button>
        <button
          type="button"
          className={`btn ${viewTab === 'tbc' ? 'btn-primary' : ''}`}
          onClick={() => setViewTab('tbc')}
        >
          รอติดต่อกลับ / TBC ({counts.tbc})
        </button>
        <button
          type="button"
          className={`btn ${viewTab === 'confirmed' ? 'btn-primary' : ''}`}
          onClick={() => setViewTab('confirmed')}
        >
          คอนเฟิร์ม / กำลังทำ ({counts.confirmed})
        </button>
        <button
          type="button"
          className={`btn ${viewTab === 'other' ? 'btn-primary' : ''}`}
          onClick={() => setViewTab('other')}
        >
          Barther (แลกสินค้า) / ไม่รับ ({counts.other})
        </button>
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
            <option value="all">ทุกสถานะ</option>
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
                <th>วันที่ติดต่อมา</th>
                <th>แบรนด์ / รายละเอียด</th>
                <th>แพลตฟอร์ม</th>
                <th>สถานะ</th>
                <th>กำหนดลงคลิป / คอนเฟิร์ม</th>
                <th>ราคาเสนอ / สุทธิ</th>
                <th>หัก 3%</th>
                <th>รับเงินแล้ว</th>
                <th>50 ทวิ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}
                  >
                    ไม่พบรายการงานตามเงื่อนไขที่เลือก
                  </td>
                </tr>
              ) : (
                filtered.map((job) => {
                  const { net, wht } = calcWht(job.grossAmount, job.hasWht3);
                  return (
                    <tr key={job.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>
                          {formatThaiDate(job.contactDate || job.postDate)}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {job.code}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{job.brand}</div>
                        {job.campaign && (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {job.campaign}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge badge-neutral">{job.platform}</span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            job.status === 'ลงคลิปแล้ว' || job.status === 'CONFIRM'
                              ? 'badge-mint'
                              : job.status === 'TBC'
                              ? 'badge-butter'
                              : job.status === 'Barther' || job.status === 'ไม่รับงาน'
                              ? 'badge-neutral'
                              : 'badge-amber'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td>{renderScheduleCell(job)}</td>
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
                        {isInquiryOrClosed(job.status) ? (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {job.status === 'TBC' ? 'ยังไม่จ้าง' : '-'}
                          </span>
                        ) : (
                          <label className="checkbox-inline">
                            <input
                              type="checkbox"
                              checked={job.isPaid}
                              onChange={() => onToggleField(job.id, 'isPaid')}
                            />
                            <span style={{ fontSize: 12 }}>
                              {job.isPaid
                                ? 'รับแล้ว'
                                : job.payDueDate
                                ? formatThaiDate(job.payDueDate)
                                : 'รอโอน'}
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
                {editing ? 'แก้ไขข้อมูลดีล / งานรีวิว' : 'บันทึกลูกค้าติดต่อ / งานใหม่'}
              </h2>
              <button type="button" className="btn btn-sm" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="field">
                  <label>วันที่ลูกค้าติดต่อมา *</label>
                  <input
                    type="date"
                    className="input"
                    value={form.contactDate || ''}
                    onChange={(e) => setForm({ ...form, contactDate: e.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label>สถานะ</label>
                  <select
                    className="select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    {JOB_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s === 'TBC'
                          ? 'TBC — เสนอราคา / รอติดต่อกลับ'
                          : s === 'CONFIRM'
                          ? 'CONFIRM — ตกลงจ้างแล้ว'
                          : s === 'Barther'
                          ? 'Barther — เสนอแลกสินค้า (ไม่รับ)'
                          : s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>ชื่อแบรนด์ / สินค้า *</label>
                  <input
                    className="input"
                    list="brand-suggestions"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="เช่น น้ำมันปาล์มมีสุข"
                    required
                  />
                  <datalist id="brand-suggestions">
                    {brands.map((b) => (
                      <option key={b.id} value={b.name} />
                    ))}
                  </datalist>
                </div>
                <div className="field">
                  <label>ราคาที่เสนอ / ค่าจ้าง (บาท)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.grossAmount}
                    onChange={(e) => setForm({ ...form, grossAmount: e.target.value })}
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
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>รายละเอียด / หมายเหตุ</label>
                  <input
                    className="input"
                    value={form.campaign}
                    onChange={(e) => setForm({ ...form, campaign: e.target.value })}
                    placeholder="เช่น เสนอราคา 4,500 รวมวัตถุดิบ รอแบรนด์ตอบกลับ"
                  />
                </div>

                {formIsNotHired ? (
                  <div
                    style={{
                      gridColumn: '1 / -1',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--highlight-soft)',
                      fontSize: 12.5,
                      color: '#6b5804',
                    }}
                  >
                    💡 สถานะ <strong>{form.status}</strong> ยังไม่ต้องกำหนดวันส่งดราฟต์ วันลงคลิป หรือวันจ่ายเงิน — สามารถมากดปุ่ม <strong>คอนเฟิร์มจ้าง</strong> ทีหลังเมื่อลูกค้าตกลงครับ
                  </div>
                ) : (
                  <>
                    <div className="field">
                      <label>วันส่งดราฟต์</label>
                      <input
                        type="date"
                        className="input"
                        value={form.draftDate || ''}
                        onChange={(e) => setForm({ ...form, draftDate: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>วันลงคลิป</label>
                      <input
                        type="date"
                        className="input"
                        value={form.postDate || ''}
                        onChange={(e) => setForm({ ...form, postDate: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>วันกำหนดจ่ายเงิน (เครดิต)</label>
                      <input
                        type="date"
                        className="input"
                        value={form.payDueDate || ''}
                        onChange={(e) => setForm({ ...form, payDueDate: e.target.value })}
                      />
                    </div>
                  </>
                )}
              </div>

              {!formIsNotHired && (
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
              )}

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
