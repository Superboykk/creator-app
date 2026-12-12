import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  Download,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Images,
  LayoutGrid,
  Columns,
} from 'lucide-react';

export default function ImageStitchTab() {
  const [images, setImages] = useState([]);
  const [layout, setLayout] = useState('horizontal'); // 'horizontal' | 'grid'
  const [columns, setColumns] = useState(2);
  const [gap, setGap] = useState(16);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [headerText, setHeaderText] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const fileInputRef = useRef(null);

  function handleFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (!files.length) return;

    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              const img = new Image();
              img.onload = () => {
                resolve({
                  id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                  name: file.name,
                  src: String(reader.result),
                  width: img.naturalWidth || img.width,
                  height: img.naturalHeight || img.height,
                  imgEl: img,
                });
              };
              img.src = String(reader.result);
            };
            reader.readAsDataURL(file);
          })
      )
    ).then((loaded) => {
      setImages((prev) => [...prev, ...loaded]);
    });
  }

  function moveImage(index, dir) {
    setImages((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      const tmp = next[index];
      next[index] = next[target];
      next[target] = tmp;
      return next;
    });
  }

  function removeImage(id) {
    setImages((prev) => prev.filter((item) => item.id !== id));
  }

  // Render combined canvas whenever images or layout settings change
  useEffect(() => {
    if (images.length === 0) {
      setPreviewUrl('');
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const pad = Number(gap);
    const titleH = headerText.trim() ? 64 : 0;

    if (layout === 'horizontal') {
      // Normalize height to median/target (max 1400px for crispness & speed)
      const targetH = Math.min(
        1400,
        Math.max(700, Math.round(images.reduce((a, b) => a + b.height, 0) / images.length))
      );
      const scaled = images.map((im) => ({
        ...im,
        drawW: Math.round((im.width / im.height) * targetH),
        drawH: targetH,
      }));
      const totalW =
        scaled.reduce((acc, s) => acc + s.drawW, 0) +
        pad * (scaled.length + 1);
      const totalH = targetH + pad * 2 + titleH;

      canvas.width = totalW;
      canvas.height = totalH;

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, totalW, totalH);

      if (titleH > 0) {
        ctx.fillStyle = bgColor === '#111111' ? '#FFFFFF' : '#1E2421';
        ctx.font = '700 30px Sarabun, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText(headerText.trim(), pad, pad + titleH / 2 - 4);
      }

      let x = pad;
      scaled.forEach((s) => {
        ctx.drawImage(s.imgEl, x, pad + titleH, s.drawW, s.drawH);
        x += s.drawW + pad;
      });
    } else {
      // Grid layout: preserve full screenshot without cropping inside each cell
      const cols = Math.max(1, Math.min(Number(columns), images.length));
      const rows = Math.ceil(images.length / cols);
      const cellW = 820;
      // Compute row height per row based on tallest aspect ratio in that row
      const rowHeights = [];
      for (let r = 0; r < rows; r++) {
        let maxH = 400;
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          if (idx < images.length) {
            const im = images[idx];
            const h = Math.round((im.height / im.width) * cellW);
            if (h > maxH) maxH = h;
          }
        }
        rowHeights.push(Math.min(1600, maxH));
      }

      const totalW = cols * cellW + pad * (cols + 1);
      const totalH =
        rowHeights.reduce((a, b) => a + b, 0) + pad * (rows + 1) + titleH;

      canvas.width = totalW;
      canvas.height = totalH;

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, totalW, totalH);

      if (titleH > 0) {
        ctx.fillStyle = bgColor === '#111111' ? '#FFFFFF' : '#1E2421';
        ctx.font = '700 32px Sarabun, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText(headerText.trim(), pad, pad + titleH / 2 - 4);
      }

      let curY = pad + titleH;
      for (let r = 0; r < rows; r++) {
        const rh = rowHeights[r];
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          if (idx >= images.length) break;
          const im = images[idx];
          const cellX = pad + c * (cellW + pad);

          // Fit image inside (cellW x rh) without cropping
          const ratio = Math.min(cellW / im.width, rh / im.height);
          const drawW = Math.round(im.width * ratio);
          const drawH = Math.round(im.height * ratio);
          const drawX = cellX + Math.round((cellW - drawW) / 2);
          const drawY = curY + Math.round((rh - drawH) / 2);

          ctx.drawImage(im.imgEl, drawX, drawY, drawW, drawH);
        }
        curY += rh + pad;
      }
    }

    setPreviewUrl(canvas.toDataURL('image/png'));
  }, [images, layout, columns, gap, bgColor, headerText]);

  function handleDownload() {
    if (!previewUrl) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = `insights-combined-${new Date().toISOString().slice(0, 10)}.png`;
    a.click();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">รวมรูปภาพ (ส่งผลหลังบ้านลูกค้า)</h1>
          <p className="page-subtitle">
            เลือกรูปได้หลายภาพ จัดเรียงลำดับ ต่อเป็นแนวนอนหรือตาราง Grid แล้วบันทึกเป็นภาพเดียว
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} /> เพิ่มรูปภาพ
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!previewUrl}
            onClick={handleDownload}
          >
            <Download size={16} /> บันทึกรูปภาพ (.png)
          </button>
        </div>
      </div>

      {/* Hidden Multi-File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Settings & Dropzone */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: '2px dashed var(--border)',
            borderRadius: 14,
            padding: '22px 16px',
            textAlign: 'center',
            cursor: 'pointer',
            background: 'var(--surface-muted)',
            marginBottom: 16,
          }}
        >
          <Images size={28} color="var(--primary)" style={{ marginBottom: 6 }} />
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            คลิกเพื่อเลือกรูปภาพ (เลือกได้หลายรูปพร้อมกัน) หรือลากรูปมาวางที่นี่
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            รองรับ JPG, PNG, WebP — รูปไม่ถูกตัดขอบ ตัวเลขหลังบ้านชัดครบ
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label>รูปแบบการจัดวาง</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`btn ${layout === 'horizontal' ? 'btn-primary' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setLayout('horizontal')}
              >
                <Columns size={15} /> แนวนอน
              </button>
              <button
                type="button"
                className={`btn ${layout === 'grid' ? 'btn-primary' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setLayout('grid')}
              >
                <LayoutGrid size={15} /> Grid (ตาราง)
              </button>
            </div>
          </div>

          {layout === 'grid' && (
            <div className="field">
              <label>จำนวนคอลัมน์ (Grid)</label>
              <select
                className="select"
                value={columns}
                onChange={(e) => setColumns(Number(e.target.value))}
              >
                <option value={2}>2 คอลัมน์</option>
                <option value={3}>3 คอลัมน์</option>
                <option value={4}>4 คอลัมน์</option>
              </select>
            </div>
          )}

          <div className="field">
            <label>ระยะห่างระหว่างรูป ({gap}px)</label>
            <select
              className="select"
              value={gap}
              onChange={(e) => setGap(Number(e.target.value))}
            >
              <option value={0}>ชิดกัน (0 px)</option>
              <option value={12}>เล็กน้อย (12 px)</option>
              <option value={16}>พอดี (16 px)</option>
              <option value={28}>กว้าง (28 px)</option>
            </select>
          </div>

          <div className="field">
            <label>สีพื้นหลัง</label>
            <select
              className="select"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
            >
              <option value="#FFFFFF">สีขาว (#FFFFFF)</option>
              <option value="#FAF8F3">สีครีมอุ่น (#FAF8F3)</option>
              <option value="#111111">สีดำ (#111111)</option>
            </select>
          </div>

          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>ข้อความหัวข้อด้านบนภาพ (ถ้าต้องการใส่)</label>
            <input
              className="input"
              placeholder="เช่น สรุปผลหลังบ้าน (Insights) — ช่องพี่กัน taoteemee"
              value={headerText}
              onChange={(e) => setHeaderText(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Reorder Thumbnails */}
      {images.length > 0 && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-title">
            <span>จัดเรียงลำดับรูปภาพ ({images.length} รูป)</span>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() => setImages([])}
            >
              <Trash2 size={14} /> ล้างทั้งหมด
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            {images.map((im, idx) => (
              <div
                key={im.id}
                style={{
                  width: 145,
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: 8,
                  background: 'var(--surface-muted)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  <span className="badge badge-butter">#{idx + 1}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    style={{ padding: '2px 6px' }}
                    onClick={() => removeImage(im.id)}
                    title="ลบรูปนี้"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <img
                  src={im.src}
                  alt={im.name}
                  style={{
                    width: '100%',
                    height: 90,
                    objectFit: 'contain',
                    borderRadius: 8,
                    background: '#fff',
                  }}
                />
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ flex: 1 }}
                    disabled={idx === 0}
                    onClick={() => moveImage(idx, -1)}
                    title="เลื่อนไปก่อนหน้า"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ flex: 1 }}
                    disabled={idx === images.length - 1}
                    onClick={() => moveImage(idx, 1)}
                    title="เลื่อนไปถัดไป"
                  >
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Combined Output Preview */}
      {previewUrl && (
        <div className="card">
          <div className="card-title">
            <span>ตัวอย่างภาพรวม (พร้อมบันทึกส่งลูกค้า)</span>
            <button
              type="button"
              className="btn btn-sm btn-mint"
              onClick={handleDownload}
            >
              <Download size={14} /> บันทึกรูปภาพ (.png)
            </button>
          </div>
          <div style={{ textAlign: 'center', overflowX: 'auto' }}>
            <img
              src={previewUrl}
              alt="Combined Result"
              style={{
                maxWidth: '100%',
                maxHeight: '72vh',
                borderRadius: 10,
                border: '1px solid var(--border)',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
