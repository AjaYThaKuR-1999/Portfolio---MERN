import { useState, useEffect, useCallback, useMemo, Fragment } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Eye,
  Users,
  Download,
  Mail,
  Globe,
  Monitor,
  Compass,
  Share2,
  MousePointerClick,
  TrendingUp,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Activity,
  X,
  Clock,
  MapPin,
} from 'lucide-react';
import api from '../../services/api';
import { fallbackAnalytics } from '../../services/mockData';
import { formatDate, formatDateTime } from '../../utils/formatDate';

const TIMEFRAMES = [
  { label: '1D', days: 1 },
  { label: '1W', days: 7 },
  { label: '1M', days: 30 },
];

const PAGE_SIZE = 10;

function formatLocation(v) {
  return [v.city, v.country].filter(Boolean).join(', ') || 'Unknown';
}

function formatEventDetails(ev) {
  switch (ev.eventType) {
    case 'page_view':
      return {
        title: `Visited ${ev.path === '/' ? 'Home Page (/)' : ev.path || '/'}`,
        detail: ev.metadata?.title || 'Page view',
      };
    case 'home_full_scroll':
      return {
        title: 'Explored Full Home Page',
        detail: `Reached ${ev.metadata?.reachedSection || 'Projects / Let’s Connect'} section`,
      };
    case 'project_click':
      return {
        title: `Opened Project: ${ev.metadata?.title || 'Project'}`,
        detail: ev.path ? `From ${ev.path}` : 'Project interaction',
      };
    case 'resume_download':
      return {
        title: 'Downloaded Resume PDF',
        detail: `Source: ${ev.metadata?.source || 'Portfolio'}`,
      };
    case 'contact_submit':
      return {
        title: 'Submitted Contact Inquiry',
        detail: `Intent: ${ev.metadata?.intent || 'General'}`,
      };
    default:
      return {
        title: ev.eventType,
        detail: ev.path || '',
      };
  }
}

function BreakdownCard({ title, icon: Icon, items = [], className = '' }) {
  const total = items.reduce((sum, i) => sum + (i.count || 0), 0) || 1;
  const max = Math.max(...items.map((i) => i.count || 0), 1);

  return (
    <div className={`paper-card p-5 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E3DCCD]">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] flex items-center justify-center text-[#C65D3B]">
              <Icon className="w-3.5 h-3.5" />
            </span>
            <h3 className="text-xs font-extrabold text-[#0D1B2A] uppercase tracking-wider">
              {title}
            </h3>
          </div>
          <span className="text-[10px] font-mono text-[#556476]">
            {items.length} {items.length === 1 ? 'source' : 'sources'}
          </span>
        </div>

        <div className="space-y-3">
          {items.length === 0 ? (
            <p className="text-xs text-[#556476] py-3">No data recorded yet.</p>
          ) : (
            items.map((item, idx) => {
              const barPct = Math.round(((item.count || 0) / max) * 100);
              const sharePct = Math.round(((item.count || 0) / total) * 100);
              return (
                <div key={idx} className="space-y-1.5 group">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#0D1B2A] font-semibold truncate pr-2">
                      {item.name || 'Unknown'}
                    </span>
                    <div className="flex items-center gap-2 shrink-0 font-mono">
                      <span className="text-[10px] text-[#556476]">{sharePct}%</span>
                      <span className="font-bold text-[#0D1B2A]">{item.count}</span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-[#EFE8DA] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0D1B2A] to-[#C65D3B] transition-all duration-500"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOverview() {
  const { refreshTick = 0, setRefreshing } = useOutletContext() || {};
  const [analytics, setAnalytics] = useState(fallbackAnalytics);
  const [days, setDays] = useState(30);
  const [locationFilter, setLocationFilter] = useState('All');
  const [deviceFilter, setDeviceFilter] = useState('All');
  const [sortBy, setSortBy] = useState('time_desc');
  const [page, setPage] = useState(1);
  const [selectedVisit, setSelectedVisit] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setRefreshing?.(true);
    try {
      const res = await api.get(`/analytics/overview?days=${days}`);
      if (res.data?.data) {
        setAnalytics(res.data.data);
      }
    } catch {
      // Keep fallback data if backend isn't connected yet
    } finally {
      setRefreshing?.(false);
    }
  }, [days, setRefreshing]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics, refreshTick]);

  const summary = analytics.summary || {};
  const topProjects = analytics.topProjects || [];
  const dailyTrend = analytics.dailyTrend || [];
  const maxDaily = Math.max(...dailyTrend.map((d) => d.visits || 0), 1);
  const periodVisits = dailyTrend.reduce((sum, d) => sum + (d.visits || 0), 0);

  const allVisits = analytics.recentVisits || [];

  // Dynamic options derived from actual visits
  const locationOptions = useMemo(() => {
    const unique = new Set(allVisits.map((v) => formatLocation(v)));
    return [...unique];
  }, [allVisits]);

  const deviceOptions = useMemo(() => {
    const unique = new Set(allVisits.map((v) => v.deviceType || 'Desktop'));
    return [...unique];
  }, [allVisits]);

  const filteredVisits = useMemo(() => {
    const filtered = allVisits.filter((v) => {
      const locOk =
        locationFilter === 'All' || formatLocation(v) === locationFilter;
      const devOk =
        deviceFilter === 'All' || (v.deviceType || 'Desktop') === deviceFilter;
      return locOk && devOk;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'actions_desc') {
        const diff = (b.events?.length || 0) - (a.events?.length || 0);
        if (diff !== 0) return diff;
      } else if (sortBy === 'actions_asc') {
        const diff = (a.events?.length || 0) - (b.events?.length || 0);
        if (diff !== 0) return diff;
      } else if (sortBy === 'time_asc') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [allVisits, locationFilter, deviceFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredVisits.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedVisits = filteredVisits.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const statCards = [
    {
      label: 'Total Visits',
      value: summary.totalVisits ?? 0,
      icon: Eye,
      accent: 'border-t-[#0D1B2A]',
    },
    {
      label: 'Unique Visitors',
      value: summary.uniqueVisitors ?? 0,
      icon: Users,
      accent: 'border-t-[#C65D3B]',
    },
    {
      label: 'Project Clicks',
      value: summary.projectClicks ?? 0,
      icon: MousePointerClick,
      accent: 'border-t-[#0D1B2A]',
    },
    {
      label: 'Resume Downloads',
      value: summary.resumeDownloads ?? 0,
      icon: Download,
      accent: 'border-t-[#C65D3B]',
    },
    {
      label: 'Inquiries',
      value: summary.totalInquiries ?? 0,
      icon: Mail,
      accent: 'border-t-[#0D1B2A]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`paper-card p-5 border-t-[3px] ${c.accent} hover:-translate-y-0.5 transition-all duration-200`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#556476]">
                  {c.label}
                </span>
                <span className="w-8 h-8 rounded-xl bg-[#EFE8DA] border border-[#D6CCB8] flex items-center justify-center text-[#C65D3B]">
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[#0D1B2A]">
                {c.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4 Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <BreakdownCard title="Top Countries" icon={Globe} items={analytics.byCountry} />
        <BreakdownCard title="Browsers" icon={Compass} items={analytics.byBrowser} />
        <BreakdownCard title="Devices" icon={Monitor} items={analytics.byDevice} />
        <BreakdownCard title="Referrers" icon={Share2} items={analytics.byReferrer} />
      </div>

      {/* Daily Trend Chart + Top Clicked Projects (equal height) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 paper-card p-5 flex flex-col justify-between h-full">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3DCCD]">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] flex items-center justify-center text-[#C65D3B]">
                <TrendingUp className="w-3.5 h-3.5" />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-[#0D1B2A] uppercase tracking-wider">
                  Traffic Trend ({TIMEFRAMES.find((t) => t.days === days)?.label})
                </h3>
                <p className="text-[11px] text-[#556476]">
                  {periodVisits} visits • Peak {dailyTrend.length ? maxDaily : 0}/day
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFE8DA] text-[10px] font-mono font-bold text-[#4B5B6E]">
                <ShieldCheck className="w-3 h-3 text-[#C65D3B]" />
                {summary.botVisits ?? 0} bots filtered
              </span>

              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8]">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf.days}
                    type="button"
                    onClick={() => setDays(tf.days)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                      days === tf.days
                        ? 'bg-[#0D1B2A] text-[#FAF7F0]'
                        : 'text-[#4B5B6E] hover:text-[#0D1B2A]'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {dailyTrend.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-xs text-[#556476]">
              No daily traffic recorded in this timeframe yet.
            </div>
          ) : (
            <div className="pt-4">
              <div className="relative h-40 flex items-end gap-1.5 border-b border-[#E3DCCD] pb-1">
                {dailyTrend.map((d) => {
                  const heightPct = Math.max(
                    Math.round(((d.visits || 0) / maxDaily) * 100),
                    8
                  );
                  return (
                    <div
                      key={d.date}
                      title={`${formatDate(d.date)}: ${d.visits} visits`}
                      className="flex-1 h-full flex flex-col items-center justify-end gap-1 group"
                    >
                      <span className="text-[10px] font-mono font-bold text-[#C65D3B] opacity-0 group-hover:opacity-100 transition-opacity">
                        {d.visits}
                      </span>
                      <div
                        className="w-full max-w-[28px] rounded-t-md bg-gradient-to-t from-[#0D1B2A] to-[#274160] group-hover:from-[#C65D3B] group-hover:to-[#E89B7E] transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] font-mono text-[#556476] mt-2">
                <span>{formatDate(dailyTrend[0]?.date)}</span>
                {dailyTrend.length > 2 && (
                  <span>{formatDate(dailyTrend[Math.floor(dailyTrend.length / 2)]?.date)}</span>
                )}
                <span>{formatDate(dailyTrend[dailyTrend.length - 1]?.date)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 flex">
          <BreakdownCard
            title="Top Clicked Projects"
            icon={MousePointerClick}
            items={topProjects.map((p) => ({ name: p.title, count: p.count }))}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Recent Visitor Logs Table */}
      <div className="paper-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#E3DCCD]">
          <div>
            <h2 className="text-base font-extrabold text-[#0D1B2A]">
              Recent Visitor Logs
            </h2>
            <p className="text-xs text-[#556476]">
              Showing {paginatedVisits.length} of {filteredVisits.length} visits
            </p>
          </div>

          {/* Dynamic Location & Device Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={locationFilter}
              onChange={(e) => {
                setLocationFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] text-xs font-bold text-[#0D1B2A] focus:outline-none focus:border-[#C65D3B] cursor-pointer"
            >
              <option value="All">All Locations</option>
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <select
              value={deviceFilter}
              onChange={(e) => {
                setDeviceFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] text-xs font-bold text-[#0D1B2A] focus:outline-none focus:border-[#C65D3B] cursor-pointer"
            >
              <option value="All">All Devices</option>
              {deviceOptions.map((dev) => (
                <option key={dev} value={dev}>
                  {dev}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] text-xs font-bold text-[#0D1B2A] focus:outline-none focus:border-[#C65D3B] cursor-pointer"
            >
              <option value="time_desc">Sort: Latest Time</option>
              <option value="time_asc">Sort: Oldest Time</option>
              <option value="actions_desc">Sort: Most Actions</option>
              <option value="actions_asc">Sort: Fewest Actions</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E3DCCD] text-[#556476] uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">IP Address</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Device</th>
                <th className="py-3 px-3">Browser / OS</th>
                <th className="py-3 px-3">Screen</th>
                <th className="py-3 px-3">Referrer</th>
                <th className="py-3 px-3">Actions</th>
                <th className="py-3 px-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3DCCD]">
              {paginatedVisits.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#556476]">
                    No matching visitor logs found.
                  </td>
                </tr>
              ) : (
                paginatedVisits.map((v) => {
                  const events = v.events || [];
                  return (
                    <tr
                      key={v._id}
                      onClick={() => setSelectedVisit(v)}
                      className="hover:bg-[#EFE8DA]/65 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3 font-mono text-[#C65D3B] font-semibold">
                        {v.ip || '—'}
                      </td>
                      <td className="py-3 px-3 text-[#0D1B2A]">
                        {formatLocation(v)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-[#EFE8DA] border border-[#D6CCB8] text-[11px] font-bold text-[#0D1B2A]">
                          {v.deviceType || 'Desktop'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#0D1B2A]">
                        {v.browser || '—'}{' '}
                        <span className="text-[#556476]">/ {v.os || '—'}</span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[#556476]">
                        {v.screenResolution || '—'}
                      </td>
                      <td className="py-3 px-3 text-[#4B5B6E] font-medium">
                        {v.referrer || 'Direct'}
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EFE8DA] border border-[#D6CCB8] text-[11px] font-bold text-[#0D1B2A]">
                          <Activity className="w-3 h-3 text-[#C65D3B]" />
                          {events.length} {events.length === 1 ? 'action' : 'actions'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#556476] whitespace-nowrap">
                        {formatDateTime(v.createdAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination (10 per page) */}
        {filteredVisits.length > PAGE_SIZE && (
          <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#E3DCCD]">
            <span className="text-xs font-mono text-[#556476]">
              Page {safePage} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] text-xs font-bold text-[#0D1B2A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] text-xs font-bold text-[#0D1B2A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Visit Activity Details Modal */}
      {selectedVisit && (
        <div
          onClick={() => setSelectedVisit(null)}
          className="fixed inset-0 z-50 bg-[#0D1B2A]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-[#FAF7F0] border border-[#D6CCB8] shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="bg-[#0D1B2A] text-[#FAF7F0] px-6 py-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#E89B7E]">
                  Visit Activity Log
                </div>
                <h3 className="text-lg font-black mt-0.5">
                  {selectedVisit.ip || 'Visitor'} • {formatLocation(selectedVisit)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisit(null)}
                className="p-1.5 rounded-lg text-[#B8C4D4] hover:text-white hover:bg-[#19304B] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Visitor Metadata Strip */}
            <div className="px-6 py-3.5 bg-[#EFE8DA]/70 border-b border-[#D6CCB8] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="block text-[10px] font-mono uppercase text-[#556476]">
                  Device / OS
                </span>
                <span className="font-bold text-[#0D1B2A]">
                  {selectedVisit.deviceType || 'Desktop'} • {selectedVisit.os || '—'}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-mono uppercase text-[#556476]">
                  Browser
                </span>
                <span className="font-bold text-[#0D1B2A]">
                  {selectedVisit.browser || '—'}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-mono uppercase text-[#556476]">
                  Screen
                </span>
                <span className="font-mono font-bold text-[#0D1B2A]">
                  {selectedVisit.screenResolution || '—'}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-mono uppercase text-[#556476]">
                  Source
                </span>
                <span className="font-bold text-[#C65D3B]">
                  {selectedVisit.referrer || 'Direct'}
                </span>
              </div>
            </div>

            {/* Chronological Actions List */}
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
              {/* Step 1: Arrival */}
              <div className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-[#EFE8DA]/60 border border-[#D6CCB8]">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#0D1B2A] text-[#FAF7F0] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#0D1B2A]">
                      Arrived on Portfolio
                    </div>
                    <div className="text-xs text-[#556476] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#C65D3B]" />
                      {formatLocation(selectedVisit)} via{' '}
                      {selectedVisit.referrer || 'Direct'}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#556476] flex items-center gap-1 shrink-0">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(selectedVisit.createdAt)}
                </span>
              </div>

              {/* Subsequent Events */}
              {(selectedVisit.events || []).length === 0 ? (
                <p className="text-xs text-[#556476] text-center py-4">
                  No additional actions recorded during this visit yet.
                </p>
              ) : (
                (selectedVisit.events || []).map((ev, idx) => {
                  const info = formatEventDetails(ev);
                  return (
                    <div
                      key={ev._id || idx}
                      className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-white border border-[#E3DCCD]"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#C65D3B] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 2}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#0D1B2A]">
                            {info.title}
                          </div>
                          {info.detail && (
                            <div className="text-xs text-[#556476] mt-0.5">
                              {info.detail}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-[#556476] shrink-0">
                        {ev.createdAt ? formatDateTime(ev.createdAt) : ''}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
