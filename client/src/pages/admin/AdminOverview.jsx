import { useState, useEffect } from 'react';
import {
  Eye,
  Users,
  Download,
  Mail,
  Globe,
  Monitor,
  Compass,
  Share2,
  RefreshCw,
} from 'lucide-react';
import api from '../../services/api';
import { fallbackAnalytics } from '../../services/mockData';

function BreakdownCard({ title, icon: Icon, items = [] }) {
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <div className="paper-card p-5">
      <div className="flex items-center gap-2.5 mb-4">
        <Icon className="w-4 h-4 text-[#C65D3B]" />
        <h3 className="text-xs font-bold text-[#102033] uppercase tracking-wider">{title}</h3>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="text-xs text-[#556476]">No data recorded yet.</p>
        ) : (
          items.map((item, idx) => {
            const pct = Math.round((item.count / max) * 100);
            return (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#102033] font-semibold truncate pr-2">
                    {item.name || 'Unknown'}
                  </span>
                  <span className="text-[#556476] font-mono">{item.count}</span>
                </div>
                <div className="h-1.5 w-full bg-[#EAE3D5] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#102033] rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function AdminOverview() {
  const [analytics, setAnalytics] = useState(fallbackAnalytics);
  const [loading, setLoading] = useState(false);
  const [searchIp, setSearchIp] = useState('');

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics/overview');
      if (res.data?.data) {
        setAnalytics(res.data.data);
      }
    } catch {
      // Keep fallback data if backend isn't connected yet
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const summary = analytics.summary || {};
  const recentVisits = (analytics.recentVisits || []).filter((v) => {
    if (!searchIp.trim()) return true;
    const q = searchIp.toLowerCase();
    return (
      v.ip?.toLowerCase().includes(q) ||
      v.country?.toLowerCase().includes(q) ||
      v.city?.toLowerCase().includes(q) ||
      v.browser?.toLowerCase().includes(q) ||
      v.referrer?.toLowerCase().includes(q)
    );
  });

  const statCards = [
    { label: 'Total Visits', value: summary.totalVisits ?? 0, icon: Eye },
    { label: 'Unique Visitors', value: summary.uniqueVisitors ?? 0, icon: Users },
    { label: 'Resume Downloads', value: summary.resumeDownloads ?? 0, icon: Download },
    { label: 'Inquiries', value: summary.totalInquiries ?? 0, icon: Mail },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#102033]">
            Visitor Analytics &amp; Telemetry
          </h1>
          <p className="text-sm text-[#4B5B6E] mt-1">
            Track visitor IPs, geolocation, browsers, devices, and traffic sources.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          disabled={loading}
          className="btn-sand text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="paper-card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#556476]">
                  {c.label}
                </span>
                <Icon className="w-4 h-4 text-[#C65D3B]" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[#102033]">{c.value}</div>
            </div>
          );
        })}
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <BreakdownCard title="Top Countries" icon={Globe} items={analytics.byCountry} />
        <BreakdownCard title="Browsers" icon={Compass} items={analytics.byBrowser} />
        <BreakdownCard title="Devices" icon={Monitor} items={analytics.byDevice} />
        <BreakdownCard title="Referrers" icon={Share2} items={analytics.byReferrer} />
      </div>

      {/* Recent Visitor Logs Table */}
      <div className="paper-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="text-base font-bold text-[#102033]">Recent Visitor Logs</h2>
          <input
            type="text"
            value={searchIp}
            onChange={(e) => setSearchIp(e.target.value)}
            placeholder="Filter by IP, country, browser, referrer..."
            className="input-field max-w-xs"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E3DCCD] text-[#556476] uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">IP Address</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Browser / OS</th>
                <th className="py-3 px-3">Device</th>
                <th className="py-3 px-3">Referrer</th>
                <th className="py-3 px-3">Page</th>
                <th className="py-3 px-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3DCCD]">
              {recentVisits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#556476]">
                    No matching visitor logs found.
                  </td>
                </tr>
              ) : (
                recentVisits.map((v) => (
                  <tr key={v._id} className="hover:bg-[#F5F1E8]/70 transition-colors">
                    <td className="py-3 px-3 font-mono text-[#C65D3B] font-semibold">{v.ip || '—'}</td>
                    <td className="py-3 px-3 text-[#102033]">
                      {[v.city, v.country].filter(Boolean).join(', ') || 'Unknown'}
                    </td>
                    <td className="py-3 px-3 text-[#102033]">
                      {v.browser || '—'} <span className="text-[#556476]">/ {v.os || '—'}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-[#EAE3D5] text-[11px] font-semibold text-[#102033]">
                        {v.deviceType || 'Desktop'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#4B5B6E]">{v.referrer || 'Direct'}</td>
                    <td className="py-3 px-3 font-mono text-[#556476]">{v.path || '/'}</td>
                    <td className="py-3 px-3 text-[#556476] whitespace-nowrap">
                      {v.createdAt ? new Date(v.createdAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
