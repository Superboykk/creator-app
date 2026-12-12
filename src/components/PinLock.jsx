import React, { useState } from 'react';
import { Lock, ArrowRight } from 'lucide-react';

const PASSCODE = '291226';

export default function PinLock({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (pin.trim() === PASSCODE) {
      setError('');
      onUnlock();
    } else {
      setError('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
      setPin('');
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: 390,
          width: '100%',
          padding: '30px 26px',
          textAlign: 'center',
        }}
      >
        <img
          src="./app-icon.jpg"
          alt="Taoteemee App"
          style={{
            width: 72,
            height: 72,
            borderRadius: 18,
            objectFit: 'cover',
            margin: '0 auto 14px',
            display: 'block',
            boxShadow: 'var(--shadow-sm)',
          }}
        />
        <h1 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 700 }}>
          Taoteemee App
        </h1>
        <p style={{ margin: '0 0 20px', fontSize: 13.5, color: 'var(--text-muted)' }}>
          กรุณากรอกรหัสผ่านเพื่อเข้าใช้งานระบบส่วนตัว
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            className="input"
            placeholder="กรอกรหัสผ่าน 6 หลัก"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              if (error) setError('');
            }}
            style={{
              textAlign: 'center',
              fontSize: 18,
              letterSpacing: '0.25em',
              marginBottom: 10,
            }}
            required
          />
          {error && (
            <div
              style={{
                color: 'var(--primary)',
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              {error}
            </div>
          )}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '11px 16px', fontSize: 14.5 }}
          >
            เข้าสู่ระบบ <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
