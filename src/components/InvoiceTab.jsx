import React, { useMemo, useState } from 'react';
import { Printer, Plus, Trash2, FileText } from 'lucide-react';
import { formatTHB, formatThaiDate } from '../data/initialData';

export default function InvoiceTab({ creatorProfile, brands, paidJobs }) {
  const [invoiceNo, setInvoiceNo] = useState(
    `INV-${new Date().toISOString().slice(2, 7).replace('-', '')}-001`
  );
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedBrandId, setSelectedBrandId] = useState(brands[0]?.id || '');
  const [client, setClient] = useState({
    companyName: brands[0]?.companyName || '',
    address: brands[0]?.address || '',
    taxId: brands[0]?.taxId || '',
  });
  const [hasWht3, setHasWht3] = useState(true);
  const [items, setItems] = useState([
    {
      id: 'line-1',
      description: 'ค่าจ้างผลิตคอนเทนต์รีวิวสินค้า (TikTok)',
      amount: 18000,
    },
  ]);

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
    }
    setHasWht3(j.hasWht3);
    setItems([
      {
        id: `line-${Date.now()}`,
        description: `${j.campaign || j.brand} (${j.platform}) [${j.code}]`,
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
          <h1 className="page-title">Invoice — ฟอร์มใบวางบิลคลีนๆ</h1>
          <p className="page-subtitle">
            กรอกเองอิสระ หรือดึงข้อมูลจาก Brands CRM และ PaidJob แล้วกด Export PDF ได้ทันที
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => window.print()}
        >
          <Printer size={16} /> Export PDF / พิมพ์ใบวางบิล
        </button>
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
                  {b.name} ({b.companyName})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>ดึงรายการจาก PaidJob (ตัวเลือกเสริม)</label>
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
                  {j.code} • {j.brand} ({formatTHB(j.grossAmount)})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>เลขที่ใบวางบิล</label>
            <input
              className="input"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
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
          <label className="checkbox-inline" style={{ marginTop: 6 }}>
            <input
              type="checkbox"
              checked={hasWht3}
              onChange={(e) => setHasWht3(e.target.checked)}
            />
            หักภาษี ณ ที่จ่าย 3%
          </label>
        </div>
      </div>

      {/* Printable Invoice Preview */}
      <div
        className="card invoice-sheet"
        style={{
          maxWidth: 820,
          margin: '0 auto',
          padding: '28px 32px',
          borderTop: '6px solid var(--primary)',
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
                color: 'var(--primary)',
                fontWeight: 700,
                fontSize: 20,
              }}
            >
              <FileText size={20} /> ใบวางบิล / INVOICE
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              เลขที่: <strong>{invoiceNo}</strong> • วันที่: {formatThaiDate(issueDate)}
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: 13 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {creatorProfile.channelName}
            </div>
            <div>{creatorProfile.fullName}</div>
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
              ผู้รับจ้าง (ครีเอเตอร์)
            </div>
            <div>{creatorProfile.fullName}</div>
            <div>{creatorProfile.address}</div>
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
            <strong style={{ color: 'var(--text)' }}>ช่องทางรับชำระเงิน:</strong>
            <div>{creatorProfile.bankInfo}</div>
          </div>

          <div
            style={{
              minWidth: 270,
              padding: 14,
              borderRadius: 12,
              background: 'var(--highlight-soft)',
              border: '1px solid var(--secondary)',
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
              <span>ยอดโอนสุทธิ (Net Payable)</span>
              <span style={{ color: 'var(--primary)' }}>
                {formatTHB(totals.netPayable)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
