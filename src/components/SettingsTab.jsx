import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Palette,
  Check,
  Cloud,
  RefreshCw,
  ArrowUpCircle,
  ArrowDownCircle,
} from 'lucide-react';
import { THEMES } from '../data/initialData';

export default function SettingsTab({
  theme,
  onChangeTheme,
  creatorProfile,
  onSaveProfile,
  syncConfig,
  syncStatus,
  onSaveSyncConfig,
  onPullSheet,
  onPushSheet,
  onExportJson,
  onImportJson,
  onResetDemo,
}) {
  const [profile, setProfile] = useState(creatorProfile);
  const [syncForm, setSyncForm] = useState(
    syncConfig || { webAppUrl: '', syncKey: '', autoSync: false }
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const fileRef = useRef(null);

  function handleSave(e) {
    e.preventDefault();
    onSaveProfile(profile);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportJson(parsed);
      } catch {
        alert('ไฟล์ JSON ไม่ถูกต้อง');
      }
    };
    reader.readAsText(file);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">ตั้งค่า &amp; ธีมสี &amp; สำรองข้อมูล</h1>
          <p className="page-subtitle">
            ปรับแต่งข้อมูลช่องสำหรับใบวางบิล สลับธีมสี และสำรองข้อมูลเป็นไฟล์ JSON
          </p>
        </div>
      </div>

      {/* Theme Picker */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Palette size={18} color="var(--primary)" /> เลือกธีมสี (Theme)
          </span>
        </div>
        <div className="grid-2">
          {THEMES.map((t) => {
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTheme(t.id)}
                style={{
                  textAlign: 'left',
                  padding: 14,
                  borderRadius: 14,
                  border: active
                    ? '2px solid var(--primary)'
                    : '1px solid var(--border)',
                  background: active ? 'var(--primary-soft)' : 'var(--surface)',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--text)' }}>
                    {t.name}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {t.desc}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  {t.swatches.map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: hex,
                        border: '1px solid rgba(0,0,0,0.12)',
                      }}
                    />
                  ))}
                  {active && <Check size={18} color="var(--primary)" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Creator Profile */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-title">ข้อมูลครีเอเตอร์ (ใช้ออกใบวางบิลอัตโนมัติ)</div>
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="field">
              <label>ชื่อช่อง / สตูดิโอ</label>
              <input
                className="input"
                value={profile.channelName}
                onChange={(e) => setProfile({ ...profile, channelName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>ชื่อ-นามสกุล (ผู้รับเงิน)</label>
              <input
                className="input"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>เลขประจำตัวผู้เสียภาษี</label>
              <input
                className="input"
                value={profile.taxId}
                onChange={(e) => setProfile({ ...profile, taxId: e.target.value })}
              />
            </div>
            <div className="field">
              <label>บัญชีรับเงิน / PromptPay</label>
              <input
                className="input"
                value={profile.bankInfo}
                onChange={(e) => setProfile({ ...profile, bankInfo: e.target.value })}
              />
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>ที่อยู่ปกติ</label>
              <input
                className="input"
                value={profile.address || ''}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>ที่อยู่ตามบัตรประชาชน</label>
              <input
                className="input"
                value={profile.idCardAddress || ''}
                onChange={(e) => setProfile({ ...profile, idCardAddress: e.target.value })}
              />
            </div>
            <div className="field">
              <label>ที่อยู่เริ่มต้นในเอกสาร</label>
              <select
                className="select"
                value={profile.selectedAddressType || 'normal'}
                onChange={(e) =>
                  setProfile({ ...profile, selectedAddressType: e.target.value })
                }
              >
                <option value="normal">ที่อยู่ปกติ</option>
                <option value="idCard">ที่อยู่ตามบัตรประชาชน</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
            <button type="submit" className="btn btn-primary">
              บันทึกข้อมูลโปรไฟล์
            </button>
            {savedNotice && (
              <span className="badge badge-mint">บันทึกเรียบร้อยแล้ว!</span>
            )}
          </div>
        </form>
      </div>

      {/* Google Sheets Sync */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Cloud size={18} color="var(--primary)" /> เชื่อมต่อ &amp; Sync กับ Google Sheets
          </span>
          {syncStatus?.state === 'syncing' && (
            <span className="badge badge-amber">
              <RefreshCw size={12} /> กำลัง Sync...
            </span>
          )}
          {syncStatus?.state === 'ok' && (
            <span className="badge badge-mint">
              เชื่อมต่อแล้ว • {syncStatus.message}
            </span>
          )}
          {syncStatus?.state === 'error' && (
            <span className="badge badge-coral">{syncStatus.message}</span>
          )}
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 0 }}>
          นำโค้ดจากไฟล์ <code>google-apps-script/Code.gs</code> ไปวางใน Google Sheet ของคุณแล้ว Deploy เป็น Web App จากนั้นนำ URL และ Sync Key มาใส่ที่นี่
        </p>
        <div className="form-grid" style={{ marginBottom: 12 }}>
          <div className="field">
            <label>Google Apps Script Web App URL</label>
            <input
              className="input"
              placeholder="https://script.google.com/macros/s/.../exec"
              value={syncForm.webAppUrl}
              onChange={(e) => {
                const next = { ...syncForm, webAppUrl: e.target.value };
                setSyncForm(next);
                onSaveSyncConfig(next);
              }}
            />
          </div>
          <div className="field">
            <label>Sync Key / PIN</label>
            <input
              type="password"
              className="input"
              placeholder="รหัสลับที่ตั้งไว้ใน Code.gs"
              value={syncForm.syncKey}
              onChange={(e) => {
                const next = { ...syncForm, syncKey: e.target.value };
                setSyncForm(next);
                onSaveSyncConfig(next);
              }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!syncForm.webAppUrl || !syncForm.syncKey || syncStatus?.state === 'syncing'}
            onClick={onPushSheet}
          >
            <ArrowUpCircle size={16} /> อัปโหลดขึ้น Sheet (Push)
          </button>
          <button
            type="button"
            className="btn btn-mint"
            disabled={!syncForm.webAppUrl || !syncForm.syncKey || syncStatus?.state === 'syncing'}
            onClick={onPullSheet}
          >
            <ArrowDownCircle size={16} /> ดึงข้อมูลจาก Sheet (Pull)
          </button>
          <label className="checkbox-inline" style={{ marginLeft: 4 }}>
            <input
              type="checkbox"
              checked={Boolean(syncForm.autoSync)}
              onChange={(e) => {
                const next = { ...syncForm, autoSync: e.target.checked };
                setSyncForm(next);
                onSaveSyncConfig(next);
              }}
            />
            Auto-Sync อัตโนมัติเมื่อแก้ไขข้อมูล
          </label>
        </div>
      </div>

      {/* Backup & Reset */}
      <div className="card">
        <div className="card-title">สำรอง &amp; กู้คืนข้อมูล (Local Storage)</div>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 0 }}>
          ข้อมูลทั้งหมดถูกบันทึกไว้ในเบราว์เซอร์ของคุณอัตโนมัติ สามารถ Export เก็บไว้หรือย้ายเครื่องได้
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-mint" onClick={onExportJson}>
            <Download size={16} /> Export สำรองข้อมูล (.json)
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={16} /> Import ข้อมูล (.json)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <button type="button" className="btn btn-danger" onClick={onResetDemo}>
            <RotateCcw size={16} /> รีเซ็ตเป็นข้อมูลตัวอย่างเริ่มต้น
          </button>
        </div>
      </div>
    </div>
  );
}
