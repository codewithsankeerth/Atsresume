import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck, Users, FileSearch, Database, RefreshCw, Search,
  TrendingUp, TrendingDown, Bot, Target, Calendar, Filter, X,
} from 'lucide-react';
import { supabase } from '../utils/supabase';
import { FIELD_LABELS, type ResumeField } from '../utils/skillTaxonomy';

interface AnalysisRow {
  id: string;
  file_name: string;
  ats_score: number | null;
  education_score: number | null;
  experience_score: number | null;
  formatting_score: number | null;
  keywords_score: number | null;
  ai_written_probability: number | null;
  job_match_percentage: number | null;
  resume_field: string | null;
  created_at: string;
  user_id: string;
  job_description: string | null;
}

type ScoreBand = 'all' | 'high' | 'medium' | 'low';
type DateRange = 'all' | 'today' | 'week' | 'month';

const FIELD_OPTIONS: { value: ResumeField | 'all' | 'unknown'; label: string }[] = [
  { value: 'all', label: 'All fields' },
  { value: 'technical', label: FIELD_LABELS.technical },
  { value: 'business', label: FIELD_LABELS.business },
  { value: 'healthcare', label: FIELD_LABELS.healthcare },
  { value: 'creative', label: FIELD_LABELS.creative },
  { value: 'education', label: FIELD_LABELS.education },
  { value: 'finance', label: FIELD_LABELS.finance },
  { value: 'general', label: FIELD_LABELS.general },
  { value: 'unknown', label: 'Not yet labeled' },
];

export function AdminDashboard({ email }: { email?: string }) {
  const [rows, setRows] = useState<AnalysisRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [search, setSearch] = useState('');
  const [fieldFilter, setFieldFilter] = useState<(typeof FIELD_OPTIONS)[number]['value']>('all');
  const [scoreBand, setScoreBand] = useState<ScoreBand>('all');
  const [dateRange, setDateRange] = useState<DateRange>('all');
  const [withJobDesc, setWithJobDesc] = useState<'all' | 'with' | 'without'>('all');

  const load = async () => {
    setLoading(true);
    setLoadError(false);
    const { data, error } = await supabase
      .from('resume_analyses')
      .select('id, file_name, ats_score, education_score, experience_score, formatting_score, keywords_score, ai_written_probability, job_match_percentage, resume_field, created_at, user_id, job_description')
      .order('created_at', { ascending: false })
      .range(0, 999);

    if (error) {
      console.error('Admin load failed:', error);
      setLoadError(true);
      setRows([]);
    } else {
      setRows(Array.isArray(data) ? data : []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const now = new Date();
    let cutoff: Date | null = null;
    if (dateRange === 'today') {
      cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (dateRange === 'week') {
      cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (dateRange === 'month') {
      cutoff = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    }

    return rows.filter((row) => {
      if (search && !row.file_name.toLowerCase().includes(search.toLowerCase())) return false;

      if (fieldFilter !== 'all') {
        if (fieldFilter === 'unknown' && row.resume_field) return false;
        if (fieldFilter !== 'unknown' && row.resume_field !== fieldFilter) return false;
      }

      const score = row.ats_score ?? 0;
      if (scoreBand === 'high' && score < 80) return false;
      if (scoreBand === 'medium' && (score < 60 || score >= 80)) return false;
      if (scoreBand === 'low' && score >= 60) return false;

      if (cutoff && new Date(row.created_at) < cutoff) return false;

      if (withJobDesc === 'with' && !row.job_description) return false;
      if (withJobDesc === 'without' && row.job_description) return false;

      return true;
    });
  }, [rows, search, fieldFilter, scoreBand, dateRange, withJobDesc]);

  const stats = useMemo(() => {
    const total = filtered.length;
    const avg = total
      ? Math.round(filtered.reduce((sum, r) => sum + (r.ats_score ?? 0), 0) / total)
      : 0;
    const uniqueUsers = new Set(filtered.map((r) => r.user_id)).size;
    const highScorers = filtered.filter((r) => (r.ats_score ?? 0) >= 80).length;
    const avgAi = total
      ? Math.round(filtered.reduce((sum, r) => sum + Number(r.ai_written_probability ?? 0), 0) / total)
      : 0;
    const avgJobMatch = total
      ? Math.round(filtered.reduce((sum, r) => sum + Number(r.job_match_percentage ?? 0), 0) / total)
      : 0;
    const withJd = filtered.filter((r) => r.job_description).length;

    return { total, avg, uniqueUsers, highScorers, avgAi, avgJobMatch, withJd };
  }, [filtered]);

  const fieldBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    filtered.forEach((r) => counts.set(r.resume_field ?? 'unknown', (counts.get(r.resume_field ?? 'unknown') ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [filtered]);

  const hasActiveFilters =
    search !== '' || fieldFilter !== 'all' || scoreBand !== 'all' || dateRange !== 'all' || withJobDesc !== 'all';

  const clearFilters = () => {
    setSearch('');
    setFieldFilter('all');
    setScoreBand('all');
    setDateRange('all');
    setWithJobDesc('all');
  };

  const cards = [
    { icon: FileSearch, label: 'Total Analyses', value: stats.total, bg: 'from-sky-100 to-sky-50', fg: 'text-sky-600' },
    { icon: Users, label: 'Active Users', value: stats.uniqueUsers, bg: 'from-fuchsia-100 to-fuchsia-50', fg: 'text-fuchsia-600' },
    { icon: Database, label: 'Average Score', value: stats.avg, bg: 'from-amber-100 to-amber-50', fg: 'text-amber-600' },
    { icon: TrendingUp, label: 'High Scorers (80+)', value: stats.highScorers, bg: 'from-emerald-100 to-emerald-50', fg: 'text-emerald-600' },
    { icon: TrendingDown, label: 'Needs Work (<60)', value: filtered.filter(r => (r.ats_score ?? 0) < 60).length, bg: 'from-rose-100 to-rose-50', fg: 'text-rose-600' },
    { icon: Bot, label: 'Avg AI-Written %', value: `${stats.avgAi}%`, bg: 'from-violet-100 to-violet-50', fg: 'text-violet-600' },
    { icon: Target, label: 'Avg Job Match', value: `${stats.avgJobMatch}%`, bg: 'from-teal-100 to-teal-50', fg: 'text-teal-600' },
    { icon: Calendar, label: 'With Job Description', value: stats.withJd, bg: 'from-orange-100 to-orange-50', fg: 'text-orange-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold gradient-text flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-fuchsia-500" />
            Admin Dashboard
          </h2>
          <p className="text-sm text-gray-500 mt-1">Signed in as {email}</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 py-2 bg-white/80 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-white hover:shadow transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="glass-card p-5 flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${card.bg}`}>
              <card.icon className={`w-5 h-5 ${card.fg}`} />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-bold text-gray-800">{card.value}</p>
              <p className="text-xs text-gray-500 truncate">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <h3 className="font-semibold text-gray-800">Filters</h3>
            {hasActiveFilters && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-700 font-medium">
                active
              </span>
            )}
          </div>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition"
            >
              <X className="w-3 h-3" />
              Clear all
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Search file name</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. resume.pdf"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white/90 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Career field</label>
            <select
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value as typeof fieldFilter)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white/90 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400 transition"
            >
              {FIELD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Score range</label>
            <select
              value={scoreBand}
              onChange={(e) => setScoreBand(e.target.value as ScoreBand)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white/90 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400 transition"
            >
              <option value="all">All scores</option>
              <option value="high">High (80+)</option>
              <option value="medium">Medium (60-79)</option>
              <option value="low">Low (below 60)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Time period</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRange)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white/90 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400 transition"
            >
              <option value="all">All time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {([
            ['all', 'All resumes'],
            ['with', 'With job description'],
            ['without', 'Without job description'],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setWithJobDesc(value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                withJobDesc === value
                  ? 'bg-gradient-to-r from-sky-500 to-fuchsia-500 text-white shadow'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Field breakdown */}
      {fieldBreakdown.length > 0 && (
        <div className="glass-card p-6 mb-8">
          <h3 className="font-semibold text-gray-800 mb-4">Resumes by career field</h3>
          <div className="space-y-3">
            {fieldBreakdown.map(([field, count]) => {
              const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
              const label = field === 'unknown' ? 'Not yet labeled' : FIELD_LABELS[field as ResumeField] ?? field;
              return (
                <div key={field} className="flex items-center gap-4">
                  <span className="w-44 text-sm text-gray-600 truncate">{label}</span>
                  <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 via-fuchsia-400 to-amber-400 transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-16 text-right">{count} ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Results table */}
      <div className="glass-card p-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">All Customer Analyses</h3>
          <span className="text-sm text-gray-400">
            {filtered.length} of {rows.length} shown
          </span>
        </div>
        {loadError && (
          <p className="text-sm text-red-500 py-6 text-center">Couldn't load data right now. Try refreshing.</p>
        )}
        {!loadError && loading && <p className="text-sm text-gray-400 py-6 text-center">Loading...</p>}
        {!loadError && !loading && filtered.length === 0 && (
          <p className="text-sm text-gray-400 py-6 text-center">
            {rows.length === 0 ? 'No analyses yet.' : 'No analyses match these filters.'}
          </p>
        )}
        {!loadError && !loading && filtered.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-200">
                  <th className="pb-3 pr-4 font-medium">File</th>
                  <th className="pb-3 pr-4 font-medium">Field</th>
                  <th className="pb-3 pr-4 font-medium">ATS</th>
                  <th className="pb-3 pr-4 font-medium">Edu</th>
                  <th className="pb-3 pr-4 font-medium">Exp</th>
                  <th className="pb-3 pr-4 font-medium">Fmt</th>
                  <th className="pb-3 pr-4 font-medium">Kw</th>
                  <th className="pb-3 pr-4 font-medium">AI %</th>
                  <th className="pb-3 pr-4 font-medium">JD</th>
                  <th className="pb-3 font-medium">When</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="border-b border-gray-50 hover:bg-gray-50/60 transition">
                    <td className="py-3 pr-4 text-gray-800 font-medium truncate max-w-[200px]">{row.file_name}</td>
                    <td className="py-3 pr-4">
                      {row.resume_field ? (
                        <span className="confetti-chip text-xs">{row.resume_field}</span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`font-bold ${(row.ats_score ?? 0) >= 80 ? 'text-emerald-600' : (row.ats_score ?? 0) >= 60 ? 'text-amber-600' : 'text-rose-600'}`}>
                        {row.ats_score ?? '—'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-gray-600">{row.education_score ?? '—'}</td>
                    <td className="py-3 pr-4 text-gray-600">{row.experience_score ?? '—'}</td>
                    <td className="py-3 pr-4 text-gray-600">{row.formatting_score ?? '—'}</td>
                    <td className="py-3 pr-4 text-gray-600">{row.keywords_score ?? '—'}</td>
                    <td className="py-3 pr-4 text-gray-600">{row.ai_written_probability != null ? `${Math.round(Number(row.ai_written_probability))}%` : '—'}</td>
                    <td className="py-3 pr-4">
                      {row.job_description ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 font-medium">yes</span>
                      ) : (
                        <span className="text-xs text-gray-400">no</span>
                      )}
                    </td>
                    <td className="py-3 text-gray-500">{new Date(row.created_at).toLocaleDateString()}</td>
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
