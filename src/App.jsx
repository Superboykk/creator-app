import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Package,
  Coins,
  FileText,
  Building2,
  Settings,
  Lock,
  BadgeDollarSign,
  Images,
} from 'lucide-react';
import { INITIAL_STATE } from './data/initialData';
import { pullFromGoogleSheet, pushToGoogleSheet } from './utils/sheetsSync';
import PinLock from './components/PinLock';
import DashboardTab from './components/DashboardTab';
import PaidJobsTab from './components/PaidJobsTab';
import AffiliateJobsTab from './components/AffiliateJobsTab';
import AffiliateEarningsTab from './components/AffiliateEarningsTab';
import InvoiceTab from './components/InvoiceTab';
import RateCardTab from './components/RateCardTab';
import ImageStitchTab from './components/ImageStitchTab';
import BrandsTab from './components/BrandsTab';
import SettingsTab from './components/SettingsTab';

const STORAGE_KEY = 'creator_app_state_v1_4';
const SYNC_CONFIG_KEY = 'creator_app_sync_config_v1';
const UNLOCK_SESSION_KEY = 'creator_app_unlocked_v1';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'paid', label: 'PaidJob', icon: Briefcase },
  { id: 'invoice', label: 'เอกสาร / บิล', icon: FileText },
  { id: 'ratecard', label: 'เรตการ์ด', icon: BadgeDollarSign },
  { id: 'stitch', label: 'รวมรูปภาพ', icon: Images },
  { id: 'brands', label: 'Brands CRM', icon: Building2 },
  { id: 'settings', label: 'ตั้งค่า & ธีม', icon: Settings },
  { id: 'affJobs', label: 'AffiliateJobs', icon: Package },
  { id: 'affiliate', label: 'Affiliate', icon: Coins },
];

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore parse errors
    }
    return INITIAL_STATE;
  });

  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(UNLOCK_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [paidFilter, setPaidFilter] = useState('all');
  const [syncConfig, setSyncConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(SYNC_CONFIG_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { webAppUrl: '', syncKey: '', autoSync: false };
  });
  const [syncStatus, setSyncStatus] = useState({ state: 'idle', message: '' });
  const skipNextAutoSync = useRef(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(syncConfig));
    } catch {
      // ignore
    }
  }, [syncConfig]);

  useEffect(() => {
    if (skipNextAutoSync.current) {
      skipNextAutoSync.current = false;
      return;
    }
    if (!syncConfig.autoSync || !syncConfig.webAppUrl || !syncConfig.syncKey) {
      return;
    }
    const timer = setTimeout(() => {
      handlePushSheet();
    }, 1500);
    return () => clearTimeout(timer);
  }, [state, syncConfig.autoSync]);

  async function handlePushSheet() {
    if (!syncConfig.webAppUrl || !syncConfig.syncKey) return;
    setSyncStatus({ state: 'syncing', message: 'กำลังอัปโหลด...' });
    try {
      await pushToGoogleSheet(syncConfig.webAppUrl, syncConfig.syncKey, state);
      const t = new Date().toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setSyncStatus({ state: 'ok', message: `Push ล่าสุด ${t}` });
    } catch (err) {
      setSyncStatus({ state: 'error', message: `Sync ไม่สำเร็จ: ${err.message}` });
    }
  }

  async function handlePullSheet() {
    if (!syncConfig.webAppUrl || !syncConfig.syncKey) return;
    setSyncStatus({ state: 'syncing', message: 'กำลังดึงข้อมูล...' });
    try {
      const data = await pullFromGoogleSheet(syncConfig.webAppUrl, syncConfig.syncKey);
      skipNextAutoSync.current = true;
      setState((prev) => ({
        ...prev,
        paidJobs: data.paidJobs?.length ? data.paidJobs : prev.paidJobs,
        affiliateJobs: data.affiliateJobs?.length ? data.affiliateJobs : prev.affiliateJobs,
        affiliateEarnings: data.affiliateEarnings?.length
          ? data.affiliateEarnings
          : prev.affiliateEarnings,
        brands: data.brands?.length ? data.brands : prev.brands,
        creatorProfile: data.creatorProfile
          ? { ...prev.creatorProfile, ...data.creatorProfile }
          : prev.creatorProfile,
      }));
      const t = new Date().toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setSyncStatus({ state: 'ok', message: `Pull ล่าสุด ${t}` });
    } catch (err) {
      setSyncStatus({ state: 'error', message: `ดึงข้อมูลไม่สำเร็จ: ${err.message}` });
    }
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'custom');
  }, [state.theme]);

  function handleNavigate(tabId, opts = {}) {
    if (opts.filter) setPaidFilter(opts.filter);
    else if (tabId !== 'paid') setPaidFilter('all');
    setActiveTab(tabId);
  }

  function handleSaveJob(job) {
    setState((prev) => {
      const exists = prev.paidJobs.some((j) => j.id === job.id);
      const paidJobs = exists
        ? prev.paidJobs.map((j) => (j.id === job.id ? job : j))
        : [job, ...prev.paidJobs];
      return { ...prev, paidJobs };
    });
  }

  function handleDeleteJob(id) {
    setState((prev) => ({
      ...prev,
      paidJobs: prev.paidJobs.filter((j) => j.id !== id),
    }));
  }

  function handleToggleJobField(id, field) {
    setState((prev) => ({
      ...prev,
      paidJobs: prev.paidJobs.map((j) =>
        j.id === id ? { ...j, [field]: !j[field] } : j
      ),
    }));
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `creator-app-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(data) {
    if (data && Array.isArray(data.paidJobs)) {
      setState(data);
      alert('นำเข้าข้อมูลเรียบร้อยแล้ว!');
    } else {
      alert('รูปแบบไฟล์ไม่ถูกต้อง');
    }
  }

  if (!unlocked) {
    return (
      <PinLock
        onUnlock={() => {
          try {
            sessionStorage.setItem(UNLOCK_SESSION_KEY, '1');
          } catch {
            // ignore
          }
          setUnlocked(true);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="topbar-inner">
          <div className="brand">
            <img
              src="./app-icon.jpg"
              alt="Taoteemee App"
              className="brand-logo"
              style={{ objectFit: 'cover' }}
            />
            <div>
              <div className="brand-title">Taoteemee App</div>
              <div className="brand-sub">ระบบจัดการงานรีวิว &amp; การเงินครีเอเตอร์</div>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="เมนูหลัก 7 แท็บ">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`nav-tab ${activeTab === t.id ? 'active' : ''}`}
                  onClick={() => handleNavigate(t.id)}
                >
                  <Icon size={15} />
                  {t.label}
                </button>
              );
            })}
            <button
              type="button"
              className="nav-tab"
              title="ล็อกหน้าจอ"
              onClick={() => {
                try {
                  sessionStorage.removeItem(UNLOCK_SESSION_KEY);
                } catch {
                  // ignore
                }
                setUnlocked(false);
              }}
            >
              <Lock size={15} />
              ล็อก
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <DashboardTab
            paidJobs={state.paidJobs}
            affiliateJobs={state.affiliateJobs}
            affiliateEarnings={state.affiliateEarnings}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'paid' && (
          <PaidJobsTab
            paidJobs={state.paidJobs}
            brands={state.brands}
            initialFilter={paidFilter}
            onClearFilter={() => setPaidFilter('all')}
            onSaveJob={handleSaveJob}
            onDeleteJob={handleDeleteJob}
            onToggleField={handleToggleJobField}
          />
        )}

        {activeTab === 'affJobs' && (
          <AffiliateJobsTab
            affiliateJobs={state.affiliateJobs}
            onAdd={(item) =>
              setState((prev) => ({
                ...prev,
                affiliateJobs: [item, ...prev.affiliateJobs],
              }))
            }
            onUpdateStatus={(id, status) =>
              setState((prev) => ({
                ...prev,
                affiliateJobs: prev.affiliateJobs.map((a) =>
                  a.id === id ? { ...a, status } : a
                ),
              }))
            }
            onDelete={(id) =>
              setState((prev) => ({
                ...prev,
                affiliateJobs: prev.affiliateJobs.filter((a) => a.id !== id),
              }))
            }
          />
        )}

        {activeTab === 'affiliate' && (
          <AffiliateEarningsTab
            affiliateEarnings={state.affiliateEarnings}
            onAdd={(item) =>
              setState((prev) => ({
                ...prev,
                affiliateEarnings: [item, ...prev.affiliateEarnings],
              }))
            }
            onDelete={(id) =>
              setState((prev) => ({
                ...prev,
                affiliateEarnings: prev.affiliateEarnings.filter((a) => a.id !== id),
              }))
            }
          />
        )}

        {activeTab === 'invoice' && (
          <InvoiceTab
            creatorProfile={state.creatorProfile}
            brands={state.brands}
            paidJobs={state.paidJobs}
          />
        )}

        {activeTab === 'ratecard' && <RateCardTab />}

        {activeTab === 'stitch' && <ImageStitchTab />}

        {activeTab === 'brands' && (
          <BrandsTab
            brands={state.brands}
            paidJobs={state.paidJobs}
            onSaveBrand={(brand) =>
              setState((prev) => {
                const exists = prev.brands.some((b) => b.id === brand.id);
                const brands = exists
                  ? prev.brands.map((b) => (b.id === brand.id ? brand : b))
                  : [brand, ...prev.brands];
                return { ...prev, brands };
              })
            }
            onDeleteBrand={(id) =>
              setState((prev) => ({
                ...prev,
                brands: prev.brands.filter((b) => b.id !== id),
              }))
            }
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            theme={state.theme}
            onChangeTheme={(theme) => setState((prev) => ({ ...prev, theme }))}
            creatorProfile={state.creatorProfile}
            onSaveProfile={(creatorProfile) =>
              setState((prev) => ({ ...prev, creatorProfile }))
            }
            syncConfig={syncConfig}
            syncStatus={syncStatus}
            onSaveSyncConfig={setSyncConfig}
            onPullSheet={handlePullSheet}
            onPushSheet={handlePushSheet}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onResetDemo={() => setState(INITIAL_STATE)}
          />
        )}
      </main>
    </div>
  );
}
