import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Check, RotateCcw, Sparkles } from 'lucide-react';

const RATE_STORAGE_KEY = 'creator_app_ratecard_v1';

const DEFAULT_RATE = {
  channelName: 'พี่กัน taoteemee',
  tiktokUrl: 'https://www.tiktok.com/@taoteemee',
  igUrl: 'https://www.instagram.com/gunbake/',
  igHandle: '@gunbake',
  productName: 'น้ำมันปาล์มมีสุข',
  clipCount: 1,

  rateNoIngredients: 4000,
  rateWithIngredients: 4500,
  includeGroceryScene: true,
  groceryZone: 'ปทุมธานี-ติวานนท์ (เช่น โลตัส แม็คโคร 7-11)',
  freeIgShare: true,

  maxSkus: 3,
  basketFee: 500,
  freeBasketForFood: true,
  basketRange: '1-3',
  freeCollabAndHashtag: true,
  neverDeleteClip: true,

  scriptRevisions: 2,
  videoRevisions: 2,

  genCode30: 0,
  genCode60: 500,
  genCode90: 1000,
  freeRepostAndPhoto: true,

  buyout3m: 2500,
  buyout6m: 3500,
  buyoutPermanent: 4000,

  paymentTerms:
    'ปกติมัดจำ 50% ก่อนเริ่มงาน และชำระส่วนที่เหลือ 50% หลังโพสต์งาน (หากทางแบรนด์/เอเจนซี่มีรอบเครดิต 30-45 วัน สามารถแจ้งปรับตามเงื่อนไขของทางแบรนด์ได้เลยครับ)',
};

function fmtNum(n) {
  return Number(n || 0).toLocaleString('th-TH');
}

export default function RateCardTab() {
  const [cfg, setCfg] = useState(() => {
    try {
      const saved = localStorage.getItem(RATE_STORAGE_KEY);
      if (saved) return { ...DEFAULT_RATE, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_RATE;
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(RATE_STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore
    }
  }, [cfg]);

  const generatedText = useMemo(() => {
    const lines = [];
    const productPart = cfg.productName.trim()
      ? `สำหรับสินค้า${cfg.productName.trim()} ${cfg.clipCount} คลิป `
      : `สำหรับงานรีวิว ${cfg.clipCount} คลิป `;

    lines.push(
      `สำหรับเรทรีวิวของช่อง ${cfg.channelName} (TikTok: ${cfg.tiktokUrl} / IG: ${cfg.igUrl}) ${productPart}รายละเอียดเบื้องต้นมีดังนี้ครับ`
    );
    lines.push('');
    lines.push('📌 เรทค่าผลิตคลิป (Production Rate)');
    lines.push(
      `• คลิปรีวิว TikTok พร้อมทำอาหาร (ไม่รวมค่าวัตถุดิบประกอบอาหารและค่าสินค้า): ${fmtNum(
        cfg.rateNoIngredients
      )} บาท`
    );
    lines.push(
      `• คลิปรีวิว TikTok พร้อมทำอาหาร (รวมค่าวัตถุดิบประกอบอาหารเรียบร้อยแล้ว): ${fmtNum(
        cfg.rateWithIngredients
      )} บาท`
    );
    if (cfg.includeGroceryScene) {
      lines.push(
        `• เรื่องสินค้าสำหรับถ่ายทำ: หากทางแบรนด์สะดวกส่งสินค้ามาให้ ทางเราจะยินดีอย่างมากเลยครับ หรือหากอยากให้ทางเราออกไปเลือกซื้อสินค้าเองที่ห้าง/ซูเปอร์มาร์เก็ตโซน${cfg.groceryZone} เพื่อถ่ายซีนเลือกซื้อสินค้าในคลิปด้วย ทางเราทำให้ฟรีไม่มีบวกค่าบริการเพิ่มครับ (เบิกค่าสินค้าตามบิลจริง)`
      );
    }
    if (cfg.freeIgShare) {
      lines.push(
        `• แถมฟรี! แชร์คลิปเดียวกันลง Instagram (${cfg.igHandle}) ให้ด้วยโดยไม่มีค่าใช้จ่ายเพิ่มเติมครับ`
      );
    }

    lines.push('');
    lines.push('🎯 รายละเอียดการไทอินและฟีเจอร์โซเชียล');
    lines.push(
      `• การไทอินสินค้า: สามารถวางสินค้าตัวหลัก (Hero SKU) และมีตัวรองวางประกอบหรือพูดถึงเบาๆ ได้รวมไม่เกิน ${cfg.maxSkus} SKUs ฟรีครับ`
    );
    if (cfg.freeBasketForFood) {
      lines.push(
        `• ตะกร้า TikTok Shop: ปกติมีค่าบริการ ${fmtNum(
          cfg.basketFee
        )} บาท แต่สำหรับสินค้ากลุ่มทำอาหาร/เครื่องปรุง หรือหากทางแบรนด์มีค่าคอมมิชชั่น Affiliate ให้ ทางเราสามารถติดตะกร้าให้ฟรีได้ครับ (ติดได้ ${
          cfg.basketRange
        } สินค้าต่อคลิป)`
      );
    } else {
      lines.push(
        `• ตะกร้า TikTok Shop: ค่าบริการติดตะกร้า ${fmtNum(
          cfg.basketFee
        )} บาท (ติดได้ ${cfg.basketRange} สินค้าต่อคลิป)`
      );
    }
    if (cfg.freeCollabAndHashtag) {
      lines.push(
        `• ฟีเจอร์อื่นๆ: ทำ Collab Post (IG / TikTok) และติดแฮชแท็ก (#) ตามบรีฟให้ฟรีครับ`
      );
    }
    if (cfg.neverDeleteClip) {
      lines.push(`• การคงคลิป: ไม่ลบคลิปออกจากหน้าฟีดครับ`);
    }

    lines.push('');
    lines.push('✏️ การแก้ไขงาน (Revisions)');
    lines.push(
      `• ส่งสคริปต์/สตอรี่บอร์ดให้ตรวจก่อนถ่ายทำ ปรับแก้ได้ ${cfg.scriptRevisions} ครั้ง`
    );
    lines.push(
      `• แก้ไขตัดต่อวิดีโอได้ ${cfg.videoRevisions} ครั้ง (ภายในขอบเขตบรีฟเดิม)`
    );

    lines.push('');
    lines.push('📣 สิทธิ์การใช้งานและการยิงแอด (Usage Rights & Boosting)');
    lines.push(
      `• ขอ Gen Code (Spark Ads): 30 วัน ${
        Number(cfg.genCode30) === 0 ? 'ฟรี' : `${fmtNum(cfg.genCode30)} บาท`
      } / 60 วัน ${
        Number(cfg.genCode60) === 0 ? 'ฟรี' : `${fmtNum(cfg.genCode60)} บาท`
      } / 90 วันขึ้นไป ${
        Number(cfg.genCode90) === 0 ? 'ฟรี' : `${fmtNum(cfg.genCode90)} บาท`
      }`
    );
    if (cfg.freeRepostAndPhoto) {
      lines.push(
        `• การแชร์ต่อ: ทางแบรนด์สามารถแชร์ลิงก์คลิปไปที่เพจ Facebook ของแบรนด์ หรือกด Repost ใน TikTok/IG ได้ฟรีครับ`
      );
      lines.push(
        `• ภาพนิ่ง: สามารถส่งภาพนิ่งเมนูอาหารที่ทำเสร็จคู่กับสินค้าให้ทางแบรนด์นำไปใช้ประกอบโพสต์หรือคอมเมนต์ได้ฟรีครับ`
      );
    }
    lines.push(
      `• กรณีนำไฟล์คลิปไปตัดต่อใหม่ โพสต์ลงช่องทางของแบรนด์ หรือยิงแอดจากบัญชีแบรนด์ (Buyout - ไม่รวมค่าผลิตคลิป):`
    );
    lines.push(`  - 1-3 เดือน: ${fmtNum(cfg.buyout3m)} บาท`);
    lines.push(`  - 6 เดือน: ${fmtNum(cfg.buyout6m)} บาท`);
    lines.push(`  - ซื้อขาด (Permanent): ${fmtNum(cfg.buyoutPermanent)} บาท`);

    lines.push('');
    lines.push('💳 การชำระเงินและภาษี');
    lines.push(`• รับเงินในนามบุคคลธรรมดา รองรับการหักภาษี ณ ที่จ่าย 3% ครับ`);
    lines.push(`• เงื่อนไขชำระเงิน: ${cfg.paymentTerms}`);
    lines.push('');
    lines.push(
      'หากทางแบรนด์มีบรีฟเบื้องต้น หรืออยากสอบถามรายละเอียดส่วนไหนเพิ่มเติม แจ้งได้เลยนะครับ ยินดีร่วมงานด้วยครับ 😊'
    );

    return lines.join('\n');
  }, [cfg]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(generatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">สร้างเรตการ์ดอัตโนมัติ (Rate Card)</h1>
          <p className="page-subtitle">
            ปรับแก้ราคาและเงื่อนไขได้ตามดีล แล้วกดคัดลอกข้อความสำเร็จรูปส่งให้ลูกค้าทาง LINE / Email ได้ทันที
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn"
            onClick={() => setCfg(DEFAULT_RATE)}
          >
            <RotateCcw size={15} /> คืนค่ามาตรฐาน
          </button>
          <button type="button" className="btn btn-primary" onClick={handleCopy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'คัดลอกเรียบร้อยแล้ว!' : 'คัดลอกข้อความส่งลูกค้า'}
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Editable Form */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={17} color="var(--primary)" /> ตั้งค่าข้อมูลและราคา
            </span>
          </div>

          <div className="form-grid">
            <div className="field">
              <label>ชื่อสินค้า / แบรนด์ที่จะเสนอ</label>
              <input
                className="input"
                value={cfg.productName}
                onChange={(e) => setCfg({ ...cfg, productName: e.target.value })}
                placeholder="เช่น น้ำมันปาล์มมีสุข"
              />
            </div>
            <div className="field">
              <label>จำนวนคลิป</label>
              <input
                type="number"
                min="1"
                className="input"
                value={cfg.clipCount}
                onChange={(e) => setCfg({ ...cfg, clipCount: e.target.value })}
              />
            </div>
            <div className="field">
              <label>เรทไม่รวมค่าวัตถุดิบ (บาท)</label>
              <input
                type="number"
                className="input"
                value={cfg.rateNoIngredients}
                onChange={(e) => setCfg({ ...cfg, rateNoIngredients: e.target.value })}
              />
            </div>
            <div className="field">
              <label>เรทรวมค่าวัตถุดิบแล้ว (บาท)</label>
              <input
                type="number"
                className="input"
                value={cfg.rateWithIngredients}
                onChange={(e) => setCfg({ ...cfg, rateWithIngredients: e.target.value })}
              />
            </div>
            <div className="field">
              <label>ค่าติดตะกร้า TikTok Shop ปกติ (บาท)</label>
              <input
                type="number"
                className="input"
                value={cfg.basketFee}
                onChange={(e) => setCfg({ ...cfg, basketFee: e.target.value })}
              />
            </div>
            <div className="field">
              <label>ไทอินได้สูงสุด (SKUs)</label>
              <input
                type="number"
                min="1"
                className="input"
                value={cfg.maxSkus}
                onChange={(e) => setCfg({ ...cfg, maxSkus: e.target.value })}
              />
            </div>
            <div className="field">
              <label>แก้สคริปต์ (ครั้ง)</label>
              <input
                type="number"
                min="0"
                className="input"
                value={cfg.scriptRevisions}
                onChange={(e) => setCfg({ ...cfg, scriptRevisions: e.target.value })}
              />
            </div>
            <div className="field">
              <label>แก้ตัดต่อวิดีโอ (ครั้ง)</label>
              <input
                type="number"
                min="0"
                className="input"
                value={cfg.videoRevisions}
                onChange={(e) => setCfg({ ...cfg, videoRevisions: e.target.value })}
              />
            </div>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'var(--surface-muted)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 13 }}>
              Gen Code (Spark Ads) &amp; Buyout (บาท)
            </div>
            <div className="grid-3">
              <div className="field">
                <label>Gen Code 30 วัน</label>
                <input
                  type="number"
                  className="input"
                  value={cfg.genCode30}
                  onChange={(e) => setCfg({ ...cfg, genCode30: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Gen Code 60 วัน</label>
                <input
                  type="number"
                  className="input"
                  value={cfg.genCode60}
                  onChange={(e) => setCfg({ ...cfg, genCode60: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Gen Code 90 วัน+</label>
                <input
                  type="number"
                  className="input"
                  value={cfg.genCode90}
                  onChange={(e) => setCfg({ ...cfg, genCode90: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Buyout 1-3 เดือน</label>
                <input
                  type="number"
                  className="input"
                  value={cfg.buyout3m}
                  onChange={(e) => setCfg({ ...cfg, buyout3m: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Buyout 6 เดือน</label>
                <input
                  type="number"
                  className="input"
                  value={cfg.buyout6m}
                  onChange={(e) => setCfg({ ...cfg, buyout6m: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Buyout ซื้อขาด</label>
                <input
                  type="number"
                  className="input"
                  value={cfg.buyoutPermanent}
                  onChange={(e) => setCfg({ ...cfg, buyoutPermanent: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={cfg.includeGroceryScene}
                onChange={(e) => setCfg({ ...cfg, includeGroceryScene: e.target.checked })}
              />
              ถ่ายซีนซื้อสินค้าปทุมฯ-ติวานนท์ฟรี
            </label>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={cfg.freeIgShare}
                onChange={(e) => setCfg({ ...cfg, freeIgShare: e.target.checked })}
              />
              แถมแชร์ลง IG ฟรี
            </label>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={cfg.freeBasketForFood}
                onChange={(e) => setCfg({ ...cfg, freeBasketForFood: e.target.checked })}
              />
              ติดตะกร้าฟรี (อาหาร/Affiliate)
            </label>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={cfg.freeCollabAndHashtag}
                onChange={(e) => setCfg({ ...cfg, freeCollabAndHashtag: e.target.checked })}
              />
              Collab Post + # ฟรี
            </label>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={cfg.freeRepostAndPhoto}
                onChange={(e) => setCfg({ ...cfg, freeRepostAndPhoto: e.target.checked })}
              />
              Repost + ภาพนิ่งฟรี
            </label>
          </div>

          <div className="field">
            <label>เงื่อนไขการชำระเงิน</label>
            <textarea
              className="textarea"
              rows={2}
              value={cfg.paymentTerms}
              onChange={(e) => setCfg({ ...cfg, paymentTerms: e.target.value })}
            />
          </div>
        </div>

        {/* Right: Live Ready-to-Send Message */}
        <div className="card" style={{ position: 'sticky', top: 82 }}>
          <div className="card-title">
            <span>ตัวอย่างข้อความสำเร็จรูป (พร้อมส่งให้ลูกค้า)</span>
            <button
              type="button"
              className="btn btn-sm btn-mint"
              onClick={handleCopy}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'คัดลอกแล้ว' : 'คัดลอก'}
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: 'inherit',
              fontSize: 13.5,
              lineHeight: 1.65,
              padding: 16,
              borderRadius: 12,
              background: 'var(--surface-muted)',
              border: '1px solid var(--border)',
              maxHeight: '70vh',
              overflowY: 'auto',
            }}
          >
            {generatedText}
          </pre>
        </div>
      </div>
    </div>
  );
}
