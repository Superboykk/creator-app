import React, { useMemo, useState } from 'react';
import { Printer, Plus, Trash2, FileText, CheckCircle2 } from 'lucide-react';
import { formatTHB, formatThaiDate, offsetDate } from '../data/initialData';

const DOC_TYPES = [
  {
    id: 'quotation',
    label: 'ใบเสนอราคา',
    titleTh: 'ใบเสนอราคา',
    titleEn: 'QUOTATION',
    prefix: 'QT',
    subtitle: 'สำหรับเสนอราคาให้แบรนด์ก่อนเริ่มงาน (เช่น งาน TBC)',
  },
  {
    id: 'invoice',
    label: 'ใบวางบิล',
    titleTh: 'ใบวางบิล / ใบแจ้งหนี้',
    titleEn: 'INVOICE',
    prefix: 'INV',
    subtitle: 'สำหรับเรียกเก็บเงินหลังส่งมอบงาน',
  },
  {
    id: 'receipt',
    label: 'ใบเสร็จรับเงิน',
    titleTh: 'ใบเสร็จรับเงิน',
    titleEn: 'RECEIPT',
    prefix: 'REC',
    subtitle: 'สำหรับออกหลักฐานยืนยันการรับเงินเรียบร้อยแล้ว',
  },
];

export default function InvoiceTab({ creatorProfile, brands, paidJobs }) {
  const ym = new Date().toISOString().slice(2, 7).replace('-', '');
  const [docType, setDocType] = useState('invoice');
  const [docSeq, setDocSeq] = useState(`${ym}-001`);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueOrValidDate, setDueOrValidDate] = useState(offsetDate(15));
  const [paymentMethod, setPaymentMethod] = useState('โอนเงินเข้าบัญชีธนาคาร / PromptPay');
  const [note, setNote] = useState('ขอบพระคุณที่ไว้วางใจร่วมงานกับทางช่องครับ');
  const [selectedBrandId, setSelectedBrandId] = useState(brands[0]?.id || '');
  const [client, setClient] = useState({
    companyName: brands[0]?.companyName || brands[0]?.name || '',
    address: brands[0]?.address || '',
    taxId: brands[0]?.taxId || '',
  });
  const [hasWht3, setHasWht3] = useState(true);
  const [showSignature, setShowSignature] = useState(true);
  const [addressType, setAddressType] = useState(
    creatorProfile.selectedAddressType || 'normal'
  );
  const activeCreatorAddress =
    addressType === 'idCard'
      ? creatorProfile.idCardAddress || creatorProfile.address
      : creatorProfile.address || creatorProfile.idCardAddress;
  const [items, setItems] = useState([
    {
      id: 'line-1',
      description: 'ค่าจ้างผลิตคอนเทนต์รีวิวสินค้า (TikTok)',
      amount: 4000,
    },
  ]);

  const currentDoc = DOC_TYPES.find((d) => d.id === docType) || DOC_TYPES[1];
  const docNo = `${currentDoc.prefix}-${docSeq}`;

  function handleSelectBrand(id) {
    setSelectedBrandId(id);
    const b = brands.find((x) => x.id === id);
    if (b) {
      setClient({
        companyName: b.companyName || b.name,
        address: b.address || '',
        taxId: b.taxId || '',
      });
    }
  }

  function handleImportJob(jobId) {
    const j = paidJobs.find((x) => x.id === jobId);
    if (!j) return;
    const b = brands.find((x) => x.name === j.brand);
    if (b) {
      setSelectedBrandId(b.id);
      setClient({
        companyName: b.companyName || b.name,
        address: b.address || '',
        taxId: b.taxId || '',
      });
    } else {
      setSelectedBrandId('');
      setClient({
        companyName: j.brand,
        address: '',
        taxId: '',
      });
    }
    setHasWht3(j.hasWht3);
    setItems([
      {
        id: `line-${Date.now()}`,
        description: `${j.campaign || `ค่าจ้างผลิตคอนเทนต์รีวิว (${j.brand})`} (${j.platform}) [${j.code}]`,
        amount: Number(j.grossAmount || 0),
      },
    ]);
  }

  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, it) => acc + Number(it.amount || 0), 0);
    const wht = hasWht3 ? Math.round(subtotal * 0.03 * 100) / 100 : 0;
    return {
      subtotal,
      wht,
      netPayable: Math.round((subtotal - wht) * 100) / 100,
    };
  }, [items, hasWht3]);

  return (
    <div>
      <div className="page-header no-print">
        <div>
          <h1 className="page-title">ศูนย์เอกสาร — ใบเสนอราคา / ใบวางบิล / ใบเสร็จ</h1>
          <p className="page-subtitle">
            เลือกประเภทเอกสาร ดึงข้อมูลจาก Brands CRM หรือ PaidJob แล้วกด Export PDF ได้ทันที
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => window.print()}
        >
          <Printer size={16} /> Export PDF / พิมพ์{currentDoc.label}
        </button>
      </div>

      {/* Document Type Switcher */}
      <div
        className="card no-print"
        style={{
          marginBottom: 16,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {DOC_TYPES.map((dt) => {
            const active = docType === dt.id;
            return (
              <button
                key={dt.id}
                type="button"
                className={`btn ${active ? 'btn-primary' : ''}`}
                onClick={() => setDocType(dt.id)}
              >
                <FileText size={15} />
                {dt.label} ({dt.titleEn})
              </button>
            );
          })}
        </div>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {currentDoc.subtitle}
        </span>
      </div>

      {/* Controls (Hidden when printing) */}
      <div className="card no-print" style={{ marginBottom: 18 }}>
        <div className="form-grid">
          <div className="field">
            <label>ดึงข้อมูลลูกค้าจาก Brands CRM</label>
            <select
              className="select"
              value={selectedBrandId}
              onChange={(e) => handleSelectBrand(e.target.value)}
            >
              <option value="">-- เลือกแบรนด์หรือกรอกเองด้านล่าง --</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} {b.companyName ? `(${b.companyName})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>ดึงรายการจาก PaidJob (รวมงาน TBC / CONFIRM)</label>
            <select
              className="select"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) handleImportJob(e.target.value);
              }}
            >
              <option value="">-- เลือกงานเพื่อดึงยอดอัตโนมัติ --</option>
              {paidJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.code} • {j.brand} [{j.status}] ({formatTHB(j.grossAmount)})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>เลขที่เอกสาร ({currentDoc.prefix}-...)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                className="badge badge-neutral"
                style={{ padding: '9px 12px', borderRadius: 10, fontSize: 13.5 }}
              >
                {currentDoc.prefix}-
              </span>
              <input
                className="input"
                value={docSeq}
                onChange={(e) => setDocSeq(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>วันที่ออกเอกสาร</label>
            <input
              type="date"
              className="input"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
          </div>

          {docType === 'quotation' && (
            <div className="field">
              <label>ยืนราคาถึงวันที่ (Valid Until)</label>
              <input
                type="date"
                className="input"
                value={dueOrValidDate}
                onChange={(e) => setDueOrValidDate(e.target.value)}
              />
            </div>
          )}
          {docType === 'invoice' && (
            <div className="field">
              <label>กำหนดชำระเงิน (Due Date)</label>
              <input
                type="date"
                className="input"
                value={dueOrValidDate}
                onChange={(e) => setDueOrValidDate(e.target.value)}
              />
            </div>
          )}
          {docType === 'receipt' && (
            <div className="field">
              <label>ช่องทางที่รับชำระเงิน</label>
              <input
                className="input"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label>ชื่อบริษัทลูกค้า / แบรนด์ / เอเจนซี่</label>
            <input
              className="input"
              value={client.companyName}
              onChange={(e) => setClient({ ...client, companyName: e.target.value })}
            />
          </div>
          <div className="field">
            <label>เลขประจำตัวผู้เสียภาษีลูกค้า</label>
            <input
              className="input"
              value={client.taxId}
              onChange={(e) => setClient({ ...client, taxId: e.target.value })}
            />
          </div>
          <div className="field">
            <label>ที่อยู่ผู้ออกเอกสาร (เลือกได้ 2 ที่อยู่)</label>
            <select
              className="select"
              value={addressType}
              onChange={(e) => setAddressType(e.target.value)}
            >
              <option value="normal">ที่อยู่ปกติ (ปทุมธานี)</option>
              <option value="idCard">ที่อยู่ตามบัตรประชาชน (สระบุรี)</option>
            </select>
          </div>
          <div className="field">
            <label>หมายเหตุท้ายเอกสาร</label>
            <input
              className="input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>ที่อยู่ลูกค้า</label>
            <input
              className="input"
              value={client.address}
              onChange={(e) => setClient({ ...client, address: e.target.value })}
            />
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600 }}>รายการค่าบริการ</span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setItems([
                  ...items,
                  { id: `line-${Date.now()}`, description: '', amount: 0 },
                ])
              }
            >
              <Plus size={14} /> เพิ่มรายการ
            </button>
          </div>
          {items.map((it, idx) => (
            <div
              key={it.id}
              style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}
            >
              <input
                className="input"
                placeholder={`รายละเอียดรายการที่ ${idx + 1}`}
                value={it.description}
                onChange={(e) =>
                  setItems(
                    items.map((x) =>
                      x.id === it.id ? { ...x, description: e.target.value } : x
                    )
                  )
                }
              />
              <input
                type="number"
                className="input"
                style={{ width: 150 }}
                value={it.amount}
                onChange={(e) =>
                  setItems(
                    items.map((x) =>
                      x.id === it.id ? { ...x, amount: e.target.value } : x
                    )
                  )
                }
              />
              {items.length > 1 && (
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => setItems(items.filter((x) => x.id !== it.id))}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 6 }}>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={hasWht3}
                onChange={(e) => setHasWht3(e.target.checked)}
              />
              หักภาษี ณ ที่จ่าย 3%
            </label>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={showSignature}
                onChange={(e) => setShowSignature(e.target.checked)}
              />
              ใส่ลายเซ็นในเอกสาร
            </label>
          </div>
        </div>
      </div>

      {/* Printable Document Preview */}
      <div
        className="card invoice-sheet"
        style={{
          maxWidth: 820,
          margin: '0 auto',
          padding: '28px 32px',
          borderTop: `6px solid ${docType === 'receipt' ? 'var(--mint-dark)' : 'var(--primary)'}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '1px solid var(--border)',
            paddingBottom: 16,
            marginBottom: 18,
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                color: docType === 'receipt' ? 'var(--mint-dark)' : 'var(--primary)',
                fontWeight: 700,
                fontSize: 20,
              }}
            >
              <FileText size={20} /> {currentDoc.titleTh} / {currentDoc.titleEn}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              เลขที่: <strong>{docNo}</strong> • วันที่: {formatThaiDate(issueDate)}
              {docType === 'quotation' && ` • ยืนราคาถึง: ${formatThaiDate(dueOrValidDate)}`}
              {docType === 'invoice' && ` • กำหนดชำระ: ${formatThaiDate(dueOrValidDate)}`}
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: 13 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {creatorProfile.channelName}
            </div>
            <div>{creatorProfile.fullName}</div>
            {docType === 'receipt' && (
              <div style={{ marginTop: 6 }}>
                <span className="badge badge-mint">
                  <CheckCircle2 size={13} /> ชำระเงินเรียบร้อยแล้ว (PAID)
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 20, fontSize: 13.5 }}>
          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'var(--surface-muted)',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--primary)' }}>
              {docType === 'quotation' ? 'ผู้เสนอราคา (ครีเอเตอร์)' : 'ผู้รับจ้าง / ผู้รับเงิน (ครีเอเตอร์)'}
            </div>
            <div>{creatorProfile.fullName}</div>
            <div>{activeCreatorAddress || '-'}</div>
            <div>เลขประจำตัวผู้เสียภาษี: {creatorProfile.taxId || '-'}</div>
          </div>
          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'var(--surface-muted)',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--primary)' }}>
              ลูกค้า / แบรนด์ / เอเจนซี่
            </div>
            <div style={{ fontWeight: 600 }}>{client.companyName || '-'}</div>
            <div>{client.address || '-'}</div>
            <div>เลขประจำตัวผู้เสียภาษี: {client.taxId || '-'}</div>
          </div>
        </div>

        <table style={{ marginBottom: 18 }}>
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th>
              <th>รายละเอียดงาน / บริการ</th>
              <th style={{ textAlign: 'right', width: 150 }}>จำนวนเงิน (บาท)</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={it.id}>
                <td>{i + 1}</td>
                <td>{it.description || '-'}</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>
                  {formatTHB(it.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
            alignItems: 'flex-end',
          }}
        >
          <div style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 380 }}>
            {docType === 'receipt' ? (
              <>
                <strong style={{ color: 'var(--text)' }}>ชำระเงินโดย:</strong>
                <div>{paymentMethod}</div>
              </>
            ) : (
              <>
                <strong style={{ color: 'var(--text)' }}>ช่องทางรับชำระเงิน:</strong>
                <div>{creatorProfile.bankInfo || '-'}</div>
              </>
            )}
            {note && (
              <div style={{ marginTop: 8 }}>
                <strong style={{ color: 'var(--text)' }}>หมายเหตุ:</strong> {note}
              </div>
            )}
          </div>

          <div
            style={{
              minWidth: 270,
              padding: 14,
              borderRadius: 12,
              background: docType === 'receipt' ? 'var(--mint-soft)' : 'var(--highlight-soft)',
              border: `1px solid ${docType === 'receipt' ? 'var(--mint)' : 'var(--secondary)'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
              <span>รวมเป็นเงิน</span>
              <span>{formatTHB(totals.subtotal)}</span>
            </div>
            {hasWht3 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13.5,
                  color: 'var(--primary)',
                  marginTop: 4,
                }}
              >
                <span>หัก ณ ที่จ่าย 3%</span>
                <span>-{formatTHB(totals.wht)}</span>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 16,
                fontWeight: 700,
                borderTop: '1px solid var(--border)',
                paddingTop: 8,
                marginTop: 8,
              }}
            >
              <span>
                {docType === 'receipt'
                  ? 'ยอดรับชำระสุทธิ'
                  : docType === 'quotation'
                  ? 'ยอดเสนอราคาสุทธิ'
                  : 'ยอดโอนสุทธิ (Net Payable)'}
              </span>
              <span style={{ color: docType === 'receipt' ? 'var(--mint-dark)' : 'var(--primary)' }}>
                {formatTHB(totals.netPayable)}
              </span>
            </div>
          </div>
        </div>

        {/* Signature Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 32,
            paddingTop: 18,
            borderTop: '1px dashed var(--border)',
            fontSize: 12.5,
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ textAlign: 'center', minWidth: 210, position: 'relative' }}>
            <div
              style={{
                height: 54,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                marginBottom: -10,
              }}
            >
              {showSignature && (
                <img
                  src="./sign.png"
                  alt="ลายเซ็น"
                  style={{
                    maxHeight: 54,
                    maxWidth: 165,
                    objectFit: 'contain',
                    mixBlendMode: 'multiply',
                  }}
                />
              )}
            </div>
            <div style={{ marginBottom: 4 }}>ลงชื่อ ....................................................</div>
            <div>({creatorProfile.fullName})</div>
            <div>{docType === 'quotation' ? 'ผู้เสนอราคา' : docType === 'receipt' ? 'ผู้รับเงิน' : 'ผู้วางบิล'}</div>
          </div>
          <div style={{ textAlign: 'center', minWidth: 210 }}>
            <div style={{ height: 54, marginBottom: -10 }} />
            <div style={{ marginBottom: 4 }}>ลงชื่อ ....................................................</div>
            <div>({client.companyName || 'ผู้ว่าจ้าง / ลูกค้า'})</div>
            <div>{docType === 'quotation' ? 'ผู้อนุมัติ' : 'ผู้รับเอกสาร'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
