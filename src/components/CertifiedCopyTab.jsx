import React, { useState } from 'react';
import { Printer, Download, RotateCcw, Stamp } from 'lucide-react';
import { formatThaiFullDate } from '../utils/thaiBahtText';

const DOC_OPTIONS = [
  { id: 'idcard', label: 'บัตรประชาชน', src: './idcard.jpg', file: 'idcard-signed.png' },
  { id: 'bookbank', label: 'หน้าสมุดบัญชี', src: './bookbank.jpeg', file: 'bookbank-signed.png' },
  { id: 'both', label: 'ทั้ง 2 เอกสาร (A4)', src: '', file: '' },
];

export default function CertifiedCopyTab({ creatorProfile, brands }) {
  const [selectedDoc, setSelectedDoc] = useState('idcard');
  const [showCertifiedText, setShowCertifiedText] = useState(true);
  const [purpose, setPurpose] = useState('ใช้สำหรับรับเงินค่าจ้างรีวิวสินค้าเท่านั้น');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [signDate, setSignDate] = useState(new Date().toISOString().slice(0, 10));
  const [showDate, setShowDate] = useState(true);
  const [showName, setShowName] = useState(true);
  const [showSignature, setShowSignature] = useState(true);
  const [showCrossLines, setShowCrossLines] = useState(true);

  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(68);
  const [scale, setScale] = useState(1);

  const fullPurpose = selectedBrand
    ? `ใช้สำหรับรับเงินค่าจ้างรีวิวกับ ${selectedBrand} เท่านั้น`
    : purpose;

  function resetPosition() {
    setPosX(50);
    setPosY(68);
    setScale(1);
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  async function handleDownloadPng(docItem) {
    try {
      const baseImg = await loadImage(docItem.src);
      const signImg = showSignature ? await loadImage('./sign.png') : null;

      const canvas = document.createElement('canvas');
      canvas.width = baseImg.naturalWidth || baseImg.width;
      canvas.height = baseImg.naturalHeight || baseImg.height;
      const ctx = canvas.getContext('2d');

      ctx.drawImage(baseImg, 0, 0, canvas.width, canvas.height);

      const cx = (posX / 100) * canvas.width;
      const cy = (posY / 100) * canvas.height;
      const baseUnit = Math.min(canvas.width, canvas.height);
      const fontSize = Math.round(baseUnit * 0.032 * scale);

      // Optional 2 diagonal cross lines across document
      if (showCrossLines) {
        ctx.save();
        ctx.strokeStyle = 'rgba(22, 48, 110, 0.72)';
        ctx.lineWidth = Math.max(2, Math.round(baseUnit * 0.004));
        const span = baseUnit * 0.42 * scale;
        ctx.beginPath();
        ctx.moveTo(cx - span, cy + span * 0.25);
        ctx.lineTo(cx + span, cy - span * 0.45);
        ctx.moveTo(cx - span, cy + span * 0.34);
        ctx.lineTo(cx + span, cy - span * 0.36);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#142B6F';

      let currentY = cy - fontSize * 1.4;

      if (showCertifiedText) {
        ctx.font = `700 ${Math.round(fontSize * 1.15)}px Sarabun, sans-serif`;
        ctx.fillText('สำเนาถูกต้อง', cx, currentY);
        currentY += fontSize * 1.3;
      }

      if (fullPurpose.trim()) {
        ctx.font = `600 ${Math.round(fontSize * 0.92)}px Sarabun, sans-serif`;
        ctx.fillText(fullPurpose.trim(), cx, currentY);
        currentY += fontSize * 1.15;
      }

      if (signImg) {
        const sigH = baseUnit * 0.11 * scale;
        const sigW = (signImg.width / signImg.height) * sigH;
        ctx.drawImage(signImg, cx - sigW / 2, currentY - sigH * 0.15, sigW, sigH);
        currentY += sigH * 0.95;
      }

      if (showName) {
        ctx.font = `600 ${Math.round(fontSize * 0.9)}px Sarabun, sans-serif`;
        ctx.fillText(`(${creatorProfile.fullName})`, cx, currentY);
        currentY += fontSize * 1.15;
      }

      if (showDate) {
        ctx.font = `500 ${Math.round(fontSize * 0.85)}px Sarabun, sans-serif`;
        ctx.fillText(`วันที่ ${formatThaiFullDate(signDate)}`, cx, currentY);
      }
      ctx.restore();

      const link = document.createElement('a');
      link.download = docItem.file;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      alert('ไม่สามารถสร้างไฟล์รูปภาพได้ กรุณาลองกด Export PDF แทนครับ');
    }
  }

  function renderDocumentCard(docItem) {
    return (
      <div
        key={docItem.id}
        className="invoice-sheet"
        style={{
          background: '#fff',
          border: '1px solid var(--border)',
          borderRadius: 14,
          padding: 16,
          marginBottom: 18,
          maxWidth: 780,
          marginLeft: 'auto',
          marginRight: 'auto',
        }}
      >
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 15 }}>{docItem.label}</span>
          <button
            type="button"
            className="btn btn-sm btn-mint"
            onClick={() => handleDownloadPng(docItem)}
          >
            <Download size={14} /> ดาวน์โหลดรูป (.png)
          </button>
        </div>

        <div
          style={{
            position: 'relative',
            width: '100%',
            overflow: 'hidden',
            borderRadius: 10,
            border: '1px solid #E5E2DC',
          }}
        >
          <img
            src={docItem.src}
            alt={docItem.label}
            style={{ width: '100%', display: 'block', userSelect: 'none' }}
          />

          {/* Overlay Certification Block */}
          <div
            style={{
              position: 'absolute',
              left: `${posX}%`,
              top: `${posY}%`,
              transform: `translate(-50%, -50%) scale(${scale})`,
              textAlign: 'center',
              color: '#142B6F',
              pointerEvents: 'none',
              minWidth: 260,
              textShadow: '0 0 6px rgba(255,255,255,0.85)',
            }}
          >
            {showCrossLines && (
              <svg
                viewBox="0 0 320 90"
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotate(-14deg)',
                  width: 340,
                  height: 95,
                  opacity: 0.72,
                  pointerEvents: 'none',
                }}
              >
                <line x1="0" y1="36" x2="320" y2="36" stroke="#16306E" strokeWidth="2.5" />
                <line x1="0" y1="50" x2="320" y2="50" stroke="#16306E" strokeWidth="2.5" />
              </svg>
            )}

            <div style={{ position: 'relative', zIndex: 2 }}>
              {showCertifiedText && (
                <div style={{ fontWeight: 700, fontSize: 18, lineHeight: 1.25 }}>
                  สำเนาถูกต้อง
                </div>
              )}
              {fullPurpose.trim() && (
                <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>
                  {fullPurpose.trim()}
                </div>
              )}
              {showSignature && (
                <div style={{ margin: '4px 0 -4px' }}>
                  <img
                    src="./sign.png"
                    alt="ลายเซ็น"
                    style={{
                      height: 46,
                      maxWidth: 160,
                      objectFit: 'contain',
                      mixBlendMode: 'multiply',
                    }}
                  />
                </div>
              )}
              {showName && (
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  ({creatorProfile.fullName})
                </div>
              )}
              {showDate && (
                <div style={{ fontWeight: 500, fontSize: 13 }}>
                  วันที่ {formatThaiFullDate(signDate)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const docsToRender =
    selectedDoc === 'both'
      ? DOC_OPTIONS.filter((d) => d.id !== 'both')
      : DOC_OPTIONS.filter((d) => d.id === selectedDoc);

  return (
    <div>
      <div className="page-header no-print">
        <div>
          <h1 className="page-title">เซ็นสำเนาถูกต้อง (บัตรประชาชน &amp; สมุดบัญชี)</h1>
          <p className="page-subtitle">
            ใส่ลายเซ็น ขีดคร่อมเอกสาร และข้อความรับรองสำเนาถูกต้อง พร้อมดาวน์โหลดเป็นรูป .png หรือ Export PDF
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => window.print()}
        >
          <Printer size={16} /> Export PDF / พิมพ์เอกสาร
        </button>
      </div>

      {/* Controls */}
      <div className="card no-print" style={{ marginBottom: 18 }}>
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Stamp size={17} color="var(--primary)" /> ตั้งค่าการเซ็นรับรองสำเนา
          </span>
          <button type="button" className="btn btn-sm" onClick={resetPosition}>
            <RotateCcw size={14} /> รีเซ็ตตำแหน่ง
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {DOC_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`btn ${selectedDoc === opt.id ? 'btn-primary' : ''}`}
              onClick={() => setSelectedDoc(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="form-grid" style={{ marginBottom: 12 }}>
          <div className="field">
            <label>เลือกแบรนด์ (เติมข้อความให้อัตโนมัติ)</label>
            <select
              className="select"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
            >
              <option value="">-- พิมพ์ข้อความเองด้านขวา --</option>
              {brands.map((b) => (
                <option key={b.id} value={b.companyName || b.name}>
                  {b.name} {b.companyName ? `(${b.companyName})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>ข้อความกำกับ (ใช้สำหรับ...)</label>
            <input
              className="input"
              value={selectedBrand ? fullPurpose : purpose}
              onChange={(e) => {
                setSelectedBrand('');
                setPurpose(e.target.value);
              }}
              placeholder="เช่น ใช้สำหรับรับเงินค่าจ้างรีวิวสินค้าเท่านั้น"
            />
          </div>
          <div className="field">
            <label>วันที่ลงนาม</label>
            <input
              type="date"
              className="input"
              value={signDate}
              onChange={(e) => setSignDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label>ปรับตำแหน่ง &amp; ขนาดลายเซ็น (ซ้าย-ขวา: {posX}% • บน-ล่าง: {posY}%)</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                type="range"
                min="15"
                max="85"
                value={posX}
                onChange={(e) => setPosX(Number(e.target.value))}
                style={{ flex: 1 }}
                title="ตำแหน่งซ้าย-ขวา"
              />
              <input
                type="range"
                min="20"
                max="88"
                value={posY}
                onChange={(e) => setPosY(Number(e.target.value))}
                style={{ flex: 1 }}
                title="ตำแหน่งบน-ล่าง"
              />
              <input
                type="range"
                min="0.6"
                max="1.5"
                step="0.05"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                style={{ width: 85 }}
                title="ขนาด"
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={showCertifiedText}
              onChange={(e) => setShowCertifiedText(e.target.checked)}
            />
            ข้อความ "สำเนาถูกต้อง"
          </label>
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={showSignature}
              onChange={(e) => setShowSignature(e.target.checked)}
            />
            ใส่ลายเซ็น (sign.png)
          </label>
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={showName}
              onChange={(e) => setShowName(e.target.checked)}
            />
            ชื่อ ({creatorProfile.fullName})
          </label>
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={showDate}
              onChange={(e) => setShowDate(e.target.checked)}
            />
            วันที่
          </label>
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={showCrossLines}
              onChange={(e) => setShowCrossLines(e.target.checked)}
            />
            ขีดคร่อม 2 เส้นเฉียง
          </label>
        </div>
      </div>

      {/* Document Preview(s) */}
      <div>{docsToRender.map((d) => renderDocumentCard(d))}</div>
    </div>
  );
}
