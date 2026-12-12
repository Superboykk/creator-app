import React, { useMemo, useState } from 'react';
import { Printer, Plus, Trash2, FileText } from 'lucide-react';
import { offsetDate } from '../data/initialData';
import { formatThaiFullDate, thaiBahtText } from '../utils/thaiBahtText';

const DOC_TYPES = [
  {
    id: 'quotation',
    label: 'ใบเสนอราคา',
    titleEn: 'Quotation',
    titleTh: 'ใบเสนอราคา',
    prefix: 'QT',
    receiverLabel: 'ผู้รับใบเสนอราคา',
    senderLabel: 'ผู้เสนอราคา',
    subtitle: 'สำหรับเสนอราคาให้แบรนด์ก่อนเริ่มงาน (เช่น งาน TBC)',
  },
  {
    id: 'invoice',
    label: 'ใบแจ้งหนี้ / ใบวางบิล',
    titleEn: 'Invoice',
    titleTh: 'ใบแจ้งหนี้',
    prefix: '01',
    receiverLabel: 'ผู้รับใบแจ้งหนี้',
    senderLabel: 'ผู้ส่งเอกสาร',
    subtitle: 'สำหรับเรียกเก็บเงินหลังส่งมอบงาน',
  },
  {
    id: 'receipt',
    label: 'ใบเสร็จรับเงิน',
    titleEn: 'Receipt',
    titleTh: 'ใบเสร็จรับเงิน',
    prefix: 'REC',
    receiverLabel: 'ผู้จ่ายเงิน',
    senderLabel: 'ผู้รับเงิน',
    subtitle: 'สำหรับออกหลักฐานยืนยันการรับเงินเรียบร้อยแล้ว',
  },
];

function fmtPlain(num) {
  return Number(num || 0).toLocaleString('th-TH', {
    minimumFractionDigits: Number(num || 0) % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export default function InvoiceTab({ creatorProfile, brands, paidJobs }) {
  const [docType, setDocType] = useState('invoice');
  const [docNo, setDocNo] = useState('01');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueOrValidDate, setDueOrValidDate] = useState(offsetDate(15));
  const [note, setNote] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState(brands[0]?.id || '');
  const [client, setClient] = useState({
    companyName: brands[0]?.companyName || brands[0]?.name || '',
    address: brands[0]?.address || '',
    taxId: brands[0]?.taxId || '',
  });
  const [hasWht3, setHasWht3] = useState(false);
  const [showSignature, setShowSignature] = useState(true);
  const [addressType, setAddressType] = useState(
    creatorProfile.selectedAddressType || 'normal'
  );
  const [items, setItems] = useState([
    {
      id: 'line-1',
      description: `ผลิตและเผยแพร่วิดีโอ TikTok Reviews\nช่อง: ${creatorProfile.channelName || 'พี่กัน taoteemee'}\nPlatform : TikTok แบรนด์สินค้า: เอมโอชา`,
      qty: 1,
      unitPrice: 4000,
    },
  ]);

  const currentDoc = DOC_TYPES.find((d) => d.id === docType) || DOC_TYPES[1];
  const activeCreatorAddress =
    addressType === 'idCard'
      ? creatorProfile.idCardAddress || creatorProfile.address
      : creatorProfile.address || creatorProfile.idCardAddress;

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
    setHasWht3(Boolean(j.hasWht3));
    const postLine = j.postDate ? `\nกำหนดลงคลิป: ${formatThaiFullDate(j.postDate)}` : '';
    const campLine = j.campaign ? ` (${j.campaign})` : '';
    setItems([
      {
        id: `line-${Date.now()}`,
        description: `ผลิตและเผยแพร่วิดีโอ ${j.platform} Reviews${campLine}\nช่อง: ${creatorProfile.channelName || 'พี่กัน taoteemee'}\nPlatform : ${j.platform} แบรนด์สินค้า: ${j.brand}${postLine}`,
        qty: 1,
        unitPrice: Number(j.grossAmount || 0),
      },
    ]);
  }

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (acc, it) => acc + Number(it.qty || 1) * Number(it.unitPrice || 0),
      0
    );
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
          <h1 className="page-title">ศูนย์เอกสาร — ใบเสนอราคา / ใบแจ้งหนี้ / ใบเสร็จ</h1>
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
                onClick={() => {
                  setDocType(dt.id);
                  if (dt.id === 'quotation' && docNo === '01') setDocNo('QT-01');
                  else if (dt.id === 'receipt' && (docNo === '01' || docNo === 'QT-01')) setDocNo('REC-01');
                  else if (dt.id === 'invoice' && (docNo === 'QT-01' || docNo === 'REC-01')) setDocNo('01');
                }}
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

      {/* Editor Controls (Hidden when printing) */}
      <div className="card no-print" style={{ marginBottom: 20 }}>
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
                  {j.code} • {j.brand} [{j.status}] ({fmtPlain(j.grossAmount)} บ.)
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>เลขที่เอกสาร</label>
            <input
              className="input"
              value={docNo}
              onChange={(e) => setDocNo(e.target.value)}
            />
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

          {docType === 'quotation' && (
            <div className="field">
              <label>ยืนราคาถึงวันที่</label>
              <input
                type="date"
                className="input"
                value={dueOrValidDate}
                onChange={(e) => setDueOrValidDate(e.target.value)}
              />
            </div>
          )}
          {docType !== 'quotation' && (
            <div className="field">
              <label>หมายเหตุ (แสดงในกรอบตาราง)</label>
              <input
                className="input"
                placeholder="เช่น ชำระภายใน 30 วัน"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label>ชื่อลูกค้า / บริษัท</label>
            <input
              className="input"
              value={client.companyName}
              onChange={(e) => setClient({ ...client, companyName: e.target.value })}
            />
          </div>
          <div className="field">
            <label>เลขผู้เสียภาษีลูกค้า</label>
            <input
              className="input"
              value={client.taxId}
              onChange={(e) => setClient({ ...client, taxId: e.target.value })}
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
            <span style={{ fontSize: 13, fontWeight: 600 }}>รายการสินค้า / บริการ</span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setItems([
                  ...items,
                  { id: `line-${Date.now()}`, description: '', qty: 1, unitPrice: 0 },
                ])
              }
            >
              <Plus size={14} /> เพิ่มรายการ
            </button>
          </div>
          {items.map((it, idx) => (
            <div
              key={it.id}
              style={{
                display: 'flex',
                gap: 8,
                marginBottom: 8,
                alignItems: 'flex-start',
              }}
            >
              <textarea
                rows={3}
                className="textarea"
                style={{ flex: 1 }}
                placeholder={`รายละเอียดรายการที่ ${idx + 1} (ขึ้นบรรทัดใหม่ได้)`}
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
                min="1"
                className="input"
                style={{ width: 80 }}
                title="จำนวน"
                value={it.qty}
                onChange={(e) =>
                  setItems(
                    items.map((x) =>
                      x.id === it.id ? { ...x, qty: e.target.value } : x
                    )
                  )
                }
              />
              <input
                type="number"
                className="input"
                style={{ width: 130 }}
                title="ราคา/หน่วย"
                value={it.unitPrice}
                onChange={(e) =>
                  setItems(
                    items.map((x) =>
                      x.id === it.id ? { ...x, unitPrice: e.target.value } : x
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

      {/* Exact Clean Business Document Preview (Matching Reference PDF) */}
      <div
        className="invoice-sheet"
        style={{
          maxWidth: 820,
          margin: '0 auto',
          background: '#FFFFFF',
          color: '#222222',
          padding: '44px 48px',
          borderRadius: 12,
          border: '1px solid #E5E2DC',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          fontSize: 13.5,
          lineHeight: 1.55,
        }}
      >
        {/* Top Right Title */}
        <div style={{ textAlign: 'right', marginBottom: 14 }}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              lineHeight: 1.0,
              letterSpacing: '-0.02em',
              color: '#2B2B2B',
              fontFamily: "'Outfit', 'IBM Plex Sans Thai', sans-serif",
            }}
          >
            {currentDoc.titleEn}
          </div>
          <div style={{ fontSize: 19, fontWeight: 500, color: '#2B2B2B', marginTop: 4 }}>
            {currentDoc.titleTh}
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #D5D2CC', margin: '0 0 18px' }} />

        {/* Client & Doc Info */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.5fr 1fr',
            gap: 24,
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '95px 1fr', rowGap: 4 }}>
            <span style={{ color: '#555' }}>ชื่อลูกค้า</span>
            <span style={{ fontWeight: 600 }}>{client.companyName || '-'}</span>
            <span style={{ color: '#555' }}>ที่อยู่</span>
            <span>{client.address || '-'}</span>
            <span style={{ color: '#555', marginTop: 6 }}>เลขผู้เสียภาษี</span>
            <span style={{ fontWeight: 600, marginTop: 6 }}>{client.taxId || '-'}</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '80px 1fr',
              rowGap: 4,
              alignContent: 'start',
            }}
          >
            <span style={{ color: '#555' }}>เลขที่</span>
            <span style={{ fontWeight: 600 }}>{docNo}</span>
            <span style={{ color: '#555' }}>วันที่</span>
            <span style={{ fontWeight: 600 }}>{formatThaiFullDate(issueDate)}</span>
            {docType === 'quotation' && (
              <>
                <span style={{ color: '#555' }}>ยืนราคาถึง</span>
                <span>{formatThaiFullDate(dueOrValidDate)}</span>
              </>
            )}
          </div>
        </div>

        {/* Issuer Info */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.5fr 1fr',
            gap: 24,
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '95px 1fr', rowGap: 4 }}>
            <span style={{ color: '#555' }}>ผู้ออก</span>
            <span style={{ fontWeight: 600 }}>{creatorProfile.fullName}</span>
            <span style={{ color: '#555' }}>ที่อยู่</span>
            <span style={{ fontWeight: 500 }}>{activeCreatorAddress || '-'}</span>
            <span style={{ color: '#555', marginTop: 4 }}>เลขผู้เสียภาษี</span>
            <span style={{ fontWeight: 600, marginTop: 4 }}>{creatorProfile.taxId || '-'}</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '80px 1fr',
              rowGap: 4,
              alignContent: 'start',
            }}
          >
            <span style={{ color: '#555' }}>เบอร์โทร</span>
            <span style={{ fontWeight: 600 }}>{creatorProfile.phone || '062-217-9610'}</span>
            <span style={{ color: '#555' }}>อีเมล์</span>
            <span>{creatorProfile.email || '-'}</span>
          </div>
        </div>

        {/* Rounded Table Box */}
        <div
          style={{
            border: '1px solid #C8C4BC',
            borderRadius: 14,
            overflow: 'hidden',
            marginBottom: 22,
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #C8C4BC' }}>
                <th
                  style={{
                    background: 'transparent',
                    textAlign: 'center',
                    width: 65,
                    padding: '10px 8px',
                    fontWeight: 500,
                    color: '#333',
                  }}
                >
                  ลำดับ
                </th>
                <th
                  style={{
                    background: 'transparent',
                    textAlign: 'center',
                    padding: '10px 12px',
                    fontWeight: 500,
                    color: '#333',
                  }}
                >
                  รายการสินค้า
                </th>
                <th
                  style={{
                    background: 'transparent',
                    textAlign: 'center',
                    width: 80,
                    padding: '10px 8px',
                    fontWeight: 500,
                    color: '#333',
                  }}
                >
                  จำนวน
                </th>
                <th
                  style={{
                    background: 'transparent',
                    textAlign: 'right',
                    width: 110,
                    padding: '10px 12px',
                    fontWeight: 500,
                    color: '#333',
                  }}
                >
                  ราคา/หน่วย
                </th>
                <th
                  style={{
                    background: 'transparent',
                    textAlign: 'right',
                    width: 115,
                    padding: '10px 16px',
                    fontWeight: 500,
                    color: '#333',
                  }}
                >
                  ราคารวม
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => {
                const lineTotal = Number(it.qty || 1) * Number(it.unitPrice || 0);
                return (
                  <tr key={it.id}>
                    <td
                      style={{
                        textAlign: 'center',
                        verticalAlign: 'top',
                        padding: '18px 8px',
                        borderBottom: 'none',
                      }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      style={{
                        verticalAlign: 'top',
                        padding: '18px 12px',
                        whiteSpace: 'pre-line',
                        fontWeight: 500,
                        borderBottom: 'none',
                      }}
                    >
                      {it.description || '-'}
                    </td>
                    <td
                      style={{
                        textAlign: 'center',
                        verticalAlign: 'top',
                        padding: '18px 8px',
                        borderBottom: 'none',
                      }}
                    >
                      {it.qty || 1}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        verticalAlign: 'top',
                        padding: '18px 12px',
                        borderBottom: 'none',
                      }}
                    >
                      {fmtPlain(it.unitPrice)}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        verticalAlign: 'top',
                        padding: '18px 16px',
                        borderBottom: 'none',
                      }}
                    >
                      {fmtPlain(lineTotal)}
                    </td>
                  </tr>
                );
              })}
              {/* Spacer so table feels airy like the reference */}
              <tr>
                <td colSpan={5} style={{ height: items.length === 1 ? 75 : 24, borderBottom: 'none' }} />
              </tr>
            </tbody>
          </table>

          {/* Note & Subtotal */}
          <div
            style={{
              borderTop: '1px solid #C8C4BC',
              padding: '14px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 16,
            }}
          >
            <div>
              <span style={{ fontWeight: 600 }}>หมายเหตุ</span>
              {note && <div style={{ color: '#444', marginTop: 4 }}>{note}</div>}
            </div>
            <div style={{ minWidth: 220 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#444' }}>ราคารวม</span>
                <span style={{ fontWeight: 600 }}>{fmtPlain(totals.subtotal)}</span>
              </div>
              {hasWht3 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 4,
                    color: '#555',
                  }}
                >
                  <span>หัก ณ ที่จ่าย 3%</span>
                  <span>-{fmtPlain(totals.wht)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Grand Total + Thai Baht Text */}
          <div
            style={{
              borderTop: '1px solid #C8C4BC',
              padding: '14px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 15 }}>จำนวนเงินรวมทั้งสิ้น</div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>
                {fmtPlain(totals.netPayable)}
              </div>
              <div style={{ fontSize: 13.5, color: '#333' }}>
                {thaiBahtText(totals.netPayable)}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Payment Info + Signatures */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.1fr 1fr',
            gap: 24,
            alignItems: 'start',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>
              ช่องทางการชำระเงิน
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr', rowGap: 4 }}>
              <span style={{ color: '#555' }}>ชื่อบัญชี</span>
              <span style={{ fontWeight: 600 }}>{creatorProfile.fullName}</span>
              <span style={{ color: '#555' }}>เลขที่บัญชี</span>
              <span style={{ fontWeight: 600 }}>{creatorProfile.bankInfo || '-'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* Sender Signature */}
            <div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div
                    style={{
                      height: 44,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      marginBottom: -8,
                    }}
                  >
                    {showSignature && (
                      <img
                        src="./sign.png"
                        alt="ลายเซ็น"
                        style={{
                          maxHeight: 46,
                          maxWidth: 160,
                          objectFit: 'contain',
                          mixBlendMode: 'multiply',
                        }}
                      />
                    )}
                  </div>
                  <div style={{ borderBottom: '1px dotted #999', height: 6 }} />
                </div>
                <span style={{ minWidth: 95, fontWeight: 500 }}>{currentDoc.senderLabel}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
                <span style={{ color: '#555' }}>วันที่</span>
                <div
                  style={{
                    flex: 1,
                    borderBottom: '1px dotted #999',
                    textAlign: 'center',
                    paddingBottom: 2,
                    fontWeight: 500,
                  }}
                >
                  {formatThaiFullDate(issueDate)}
                </div>
                <span style={{ minWidth: 95 }} />
              </div>
            </div>

            {/* Receiver Signature */}
            <div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
                <div style={{ flex: 1, borderBottom: '1px dotted #999', height: 22 }} />
                <span style={{ minWidth: 95, fontWeight: 500 }}>{currentDoc.receiverLabel}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
                <span style={{ color: '#555' }}>วันที่</span>
                <div style={{ flex: 1, borderBottom: '1px dotted #999', height: 18 }} />
                <span style={{ minWidth: 95 }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
