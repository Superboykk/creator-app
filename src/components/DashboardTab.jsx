import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  FileCheck2,
  TrendingUp,
  Wallet,
  CalendarCheck,
  Sparkles,
} from 'lucide-react';
import { calcWht, daysUntil, formatTHB, formatThaiDate } from '../data/initialData';

export default function DashboardTab({
  paidJobs,
  affiliateJobs,
  affiliateEarnings,
  onNavigate,
}) {
  const [period, setPeriod] = useState('all');

  const months = useMemo(() => {
    const set = new Set();
    paidJobs.forEach((j) => {
      if (j.postDate) set.add(j.postDate.slice(0, 7));
    });
    affiliateEarnings.forEach((e) => {
      if (e.month) set.add(e.month);
    });
    return Array.from(set).sort().reverse();
  }, [paidJobs, affiliateEarnings]);

  const filteredPaid = useMemo(() => {
    if (period === 'all') return paidJobs;
    return paidJobs.filter((j) => (j.postDate || '').startsWith(period));
  }, [paidJobs, period]);

  const filteredAff = useMemo(() => {
    if (period === 'all') return affiliateEarnings;
    return affiliateEarnings.filter((e) => e.month === period);
  }, [affiliateEarnings, period]);

  const stats = useMemo(() => {
    let paidNetTotal = 0;
    let pendingNet = 0;
    let receivedNet = 0;
    let tbcTotal = 0;
    let tbcCount = 0;
    let overdueCount = 0;
    let urgentDeadlineCount = 0;
    let waiting50TawiCount = 0;

    filteredPaid.forEach((job) => {
      const { net } = calcWht(job.grossAmount, job.hasWht3);
      const isNonConfirmed =
        job.status === 'TBC' ||
        job.status === 'Barther' ||
        job.status === 'ไม่รับงาน';

      if (job.status === 'TBC') {
        tbcTotal += net;
        tbcCount += 1;
      }

      if (isNonConfirmed && !job.isPaid) {
        return;
      }

      paidNetTotal += net;
      if (job.isPaid) {
        receivedNet += net;
      } else {
        pendingNet += net;
        const payDays = daysUntil(job.payDueDate);
        if (payDays !== null && payDays < 0) overdueCount += 1;
      }

      if (job.status !== 'ลงคลิปแล้ว' && job.status !== 'CONFIRM') {
        const dPost = daysUntil(job.postDate);
        const dDraft = daysUntil(job.draftDate);
        if (
          (dPost !== null && dPost <= 3) ||
          (dDraft !== null && dDraft <= 2)
        ) {
          urgentDeadlineCount += 1;
        }
      }

      if (job.hasWht3 && !job.has50Tawi) {
        waiting50TawiCount += 1;
      }
    });

    const affTotal = filteredAff.reduce((acc, e) => acc + Number(e.amount || 0), 0);

    return {
      totalNet: paidNetTotal + affTotal,
      paidNetTotal,
      pendingNet,
      receivedNet,
      tbcTotal,
      tbcCount,
      affTotal,
      overdueCount,
      urgentDeadlineCount,
      waiting50TawiCount,
    };
  }, [filteredPaid, filteredAff]);

  // v1.1 Action Center: Today & Tomorrow tasks (PaidJob + AffiliateJobs, max 20 rows)
  const actionRows = useMemo(() => {
    const items = [];
    paidJobs.forEach((job) => {
      const isNotHired =
        job.status === 'TBC' || job.status === 'Barther' || job.status === 'ไม่รับงาน';
      if (isNotHired) return;

      if (job.status !== 'ลงคลิปแล้ว' && job.status !== 'CONFIRM') {
        const dDraft = daysUntil(job.draftDate);
        const dPost = daysUntil(job.postDate);
        if (dDraft !== null && dDraft <= 1) {
          items.push({
            id: `draft-${job.id}`,
            source: 'PaidJob',
            title: `${job.brand} — ${job.campaign}`,
            action: 'ส่งดราฟต์',
            date: job.draftDate,
            days: dDraft,
            platform: job.platform,
            tab: 'paid',
          });
        } else if (dPost !== null && dPost <= 3) {
          items.push({
            id: `post-${job.id}`,
            source: 'PaidJob',
            title: `${job.brand} — ${job.campaign}`,
            action: 'ลงคลิป',
            date: job.postDate,
            days: dPost,
            platform: job.platform,
            tab: 'paid',
          });
        }
      }
      if (!job.isPaid) {
        const dPay = daysUntil(job.payDueDate);
        if (dPay !== null && dPay <= 1) {
          items.push({
            id: `pay-${job.id}`,
            source: 'การเงิน',
            title: `${job.brand} (${job.code})`,
            action: 'ติดตามยอดโอน',
            date: job.payDueDate,
            days: dPay,
            platform: formatTHB(calcWht(job.grossAmount, job.hasWht3).net),
            tab: 'paid',
          });
        }
      }
    });

    affiliateJobs.forEach((aj) => {
      if (aj.status !== 'ปักตะกร้าแล้ว') {
        const d = daysUntil(aj.dueDate);
        if (d !== null && d <= 2) {
          items.push({
            id: `aff-${aj.id}`,
            source: 'AffiliateJob',
            title: aj.productName,
            action: aj.status,
            date: aj.dueDate,
            days: d,
            platform: aj.platform,
            tab: 'affJobs',
          });
        }
      }
    });

    return items.sort((a, b) => a.days - b.days).slice(0, 20);
  }, [paidJobs, affiliateJobs]);

  // Monthly chart data (last 6 months present, confirmed/paid jobs only)
  const monthlyChart = useMemo(() => {
    const map = {};
    paidJobs.forEach((j) => {
      const isNotHired =
        j.status === 'TBC' || j.status === 'Barther' || j.status === 'ไม่รับงาน';
      if (isNotHired && !j.isPaid) return;
      const m = (j.postDate || '').slice(0, 7);
      if (!m) return;
      if (!map[m]) map[m] = { month: m, paid: 0, aff: 0 };
      map[m].paid += calcWht(j.grossAmount, j.hasWht3).net;
    });
    affiliateEarnings.forEach((e) => {
      if (!e.month) return;
      if (!map[e.month]) map[e.month] = { month: e.month, paid: 0, aff: 0 };
      map[e.month].aff += Number(e.amount || 0);
    });
    const list = Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
    const maxVal = Math.max(1, ...list.map((r) => r.paid + r.aff));
    return { list: list.slice(-6), maxVal };
  }, [paidJobs, affiliateEarnings]);

  // Platform breakdown (confirmed/paid jobs only)
  const platformStats = useMemo(() => {
    const map = {};
    filteredPaid.forEach((j) => {
      const isNotHired =
        j.status === 'TBC' || j.status === 'Barther' || j.status === 'ไม่รับงาน';
      if (isNotHired && !j.isPaid) return;
      const net = calcWht(j.grossAmount, j.hasWht3).net;
      map[j.platform] = (map[j.platform] || 0) + net;
    });
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((acc, [, v]) => acc + v, 0) || 1;
    return entries.map(([name, val]) => ({
      name,
      val,
      pct: Math.round((val / total) * 100),
    }));
  }, [filteredPaid]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">แดชบอร์ดภาพรวมงานรีวิว &amp; การเงิน</h1>
          <p className="page-subtitle">
            Action Center v1.1 — รวมสถานะ PaidJob + AffiliateJobs และสรุปรายได้สุทธิ
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 165 }}
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label="กรองช่วงเวลา"
          >
            <option value="all">ทั้งหมด (ทั้งปี)</option>
            {months.map((m) => (
              <option key={m} value={m}>
                เดือน {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="kpi-card accent-primary">
          <div className="kpi-label">
            <span>รายได้รวมสุทธิ</span>
            <TrendingUp size={16} />
          </div>
          <div className="kpi-value">{formatTHB(stats.totalNet)}</div>
          <div className="kpi-sub">งานรีวิว + Affiliate</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>งานรีวิวสุทธิ (PaidJob)</span>
            <Wallet size={16} color="var(--primary)" />
          </div>
          <div className="kpi-value">{formatTHB(stats.paidNetTotal)}</div>
          <div className="kpi-sub">รับแล้ว {formatTHB(stats.receivedNet)}</div>
        </div>

        <div className="kpi-card accent-amber">
          <div className="kpi-label">
            <span>ค้างรับ / รอโอน</span>
            <Clock size={16} color="#936108" />
          </div>
          <div className="kpi-value" style={{ color: '#936108' }}>
            {formatTHB(stats.pendingNet)}
          </div>
          <div className="kpi-sub">ยอดสุทธิหลังหัก 3%</div>
        </div>

        <div className="kpi-card accent-mint">
          <div className="kpi-label">
            <span>รอคอนเฟิร์ม (TBC) / Affiliate</span>
            <Sparkles size={16} color="var(--mint-dark)" />
          </div>
          <div className="kpi-value" style={{ color: 'var(--mint-dark)' }}>
            {stats.affTotal > 0 ? formatTHB(stats.affTotal) : formatTHB(stats.tbcTotal)}
          </div>
          <div className="kpi-sub">
            TBC {stats.tbcCount} ดีล ({formatTHB(stats.tbcTotal)})
          </div>
        </div>
      </div>

      {/* Alert Pills */}
      <div className="pill-bar" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className="alert-pill coral"
          onClick={() => onNavigate('paid', { filter: 'overdue' })}
        >
          <AlertCircle size={16} />
          ทวงเงินด่วน <strong>{stats.overdueCount} งาน</strong>
        </button>
        <button
          type="button"
          className="alert-pill amber"
          onClick={() => onNavigate('paid', { filter: 'urgent' })}
        >
          <Clock size={16} />
          เดดไลน์ด่วน <strong>{stats.urgentDeadlineCount} งาน</strong>
        </button>
        <button
          type="button"
          className="alert-pill mint"
          onClick={() => onNavigate('paid', { filter: 'wht50' })}
        >
          <FileCheck2 size={16} />
          รอรับ 50 ทวิ <strong>{stats.waiting50TawiCount} ใบ</strong>
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-title">
            <span>รายได้รายเดือน (รีวิว vs Affiliate)</span>
            <span className="badge badge-neutral">6 เดือนล่าสุด</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 14,
              height: 190,
              paddingTop: 18,
              borderBottom: '1px solid var(--border)',
              paddingBottom: 10,
            }}
          >
            {monthlyChart.list.map((row) => {
              const paidH = Math.round((row.paid / monthlyChart.maxVal) * 135);
              const affH = Math.round((row.aff / monthlyChart.maxVal) * 135);
              return (
                <div
                  key={row.month}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-muted)',
                      fontWeight: 600,
                    }}
                  >
                    {formatTHB(row.paid + row.aff)}
                  </div>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: 42,
                      display: 'flex',
                      flexDirection: 'column-reverse',
                      borderRadius: 8,
                      overflow: 'hidden',
                      background: 'var(--surface-muted)',
                    }}
                  >
                    <div
                      title={`งานรีวิว: ${formatTHB(row.paid)}`}
                      style={{
                        height: Math.max(4, paidH),
                        background: 'var(--primary)',
                      }}
                    />
                    <div
                      title={`Affiliate: ${formatTHB(row.aff)}`}
                      style={{
                        height: affH > 0 ? Math.max(4, affH) : 0,
                        background: 'var(--mint)',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{row.month.slice(2)}</div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 12.5 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: 'var(--primary)',
                }}
              />
              งานรีวิว (PaidJob)
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: 'var(--mint)',
                }}
              />
              ค่าคอมฯ Affiliate
            </span>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <span>สัดส่วนรายได้ตามแพลตฟอร์ม</span>
            <span className="badge badge-butter">รวมลงช่องแบรนด์</span>
          </div>
          {platformStats.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
              ยังไม่มีข้อมูลงานในช่วงเวลานี้
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {platformStats.map((p, idx) => {
                const colors = [
                  'var(--primary)',
                  'var(--mint)',
                  'var(--secondary)',
                  'var(--highlight)',
                ];
                const barColor = colors[idx % colors.length];
                return (
                  <div key={p.name}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 13,
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{p.name}</span>
                      <span>
                        {formatTHB(p.val)} ({p.pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: 9,
                        borderRadius: 99,
                        background: 'var(--surface-muted)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${p.pct}%`,
                          height: '100%',
                          background: barColor,
                          borderRadius: 99,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* v1.1 Action Center Table */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <CalendarCheck size={18} color="var(--primary)" />
            Action Center: สิ่งที่ต้องทำวันนี้และพรุ่งนี้ (สูงสุด 20 แถว)
          </span>
          <span className="badge badge-coral">{actionRows.length} รายการ</span>
        </div>
        {actionRows.length === 0 ? (
          <div style={{ padding: '18px 0', color: 'var(--text-muted)', fontSize: 13.5 }}>
            เยี่ยมมาก! ไม่มีงานเร่งด่วนหรือยอดค้างทวงใน 1-3 วันนี้
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>หมวด</th>
                  <th>งาน / แบรนด์ / สินค้า</th>
                  <th>สิ่งที่ต้องทำ</th>
                  <th>แพลตฟอร์ม / ยอด</th>
                  <th>กำหนด</th>
                  <th>สถานะเวลา</th>
                </tr>
              </thead>
              <tbody>
                {actionRows.map((row) => (
                  <tr
                    key={row.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onNavigate(row.tab)}
                  >
                    <td>
                      <span
                        className={`badge ${
                          row.source === 'PaidJob'
                            ? 'badge-butter'
                            : row.source === 'การเงิน'
                            ? 'badge-coral'
                            : 'badge-mint'
                        }`}
                      >
                        {row.source}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{row.title}</td>
                    <td>{row.action}</td>
                    <td>{row.platform}</td>
                    <td>{formatThaiDate(row.date)}</td>
                    <td>
                      {row.days < 0 ? (
                        <span className="badge badge-coral">
                          เลยกำหนด {Math.abs(row.days)} วัน
                        </span>
                      ) : row.days === 0 ? (
                        <span className="badge badge-coral">วันนี้!</span>
                      ) : row.days === 1 ? (
                        <span className="badge badge-amber">พรุ่งนี้</span>
                      ) : (
                        <span className="badge badge-butter">อีก {row.days} วัน</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
