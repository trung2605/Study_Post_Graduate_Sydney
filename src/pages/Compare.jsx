import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line,
  ScatterChart, Scatter, ZAxis,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  LabelList,
} from 'recharts';
import { useUniversityData } from '../hooks/useUniversityData';
import {
  Scale, TrendingUp, DollarSign, Award, Briefcase,
  GraduationCap, MapPin, ChevronDown, ChevronUp, Info,
} from 'lucide-react';
import { FadeUp } from '../components/ui/Animations';

// ─── Constants ───────────────────────────────────────────────────────
const SCHOOL_COLORS = {
  wsu:       '#2563eb', // blue-600
  macquarie: '#10b981', // emerald-500
  uow:       '#f59e0b', // amber-500
  uts:       '#8b5cf6', // violet-500
};
const SCHOOL_COLORS_ARR = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6'];

const fmt = (n) => n?.toLocaleString?.() ?? 'N/A';
const fmtAud = (n) => n ? `$${n.toLocaleString()} AUD` : 'N/A';
const fmtPct = (n) => n != null ? `${n}%` : 'N/A';

// ─── Custom Tooltip Helpers ───────────────────────────────────────────
const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xl p-4 text-sm min-w-44">
      <p className="font-bold text-slate-800 mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex justify-between gap-6">
          <span style={{ color: p.fill || p.stroke }}>{p.name}</span>
          <span className="font-semibold">{typeof p.value === 'number' && p.value > 1000 ? fmtAud(p.value) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Section wrapper ──────────────────────────────────────────────────
function Section({ title, subtitle, icon: Icon, children, id }) {
  return (
    <section id={id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-7 py-5 border-b border-slate-100 bg-slate-50/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
            <Icon size={18} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 leading-tight">{title}</h2>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>
      </div>
      <div className="p-7">{children}</div>
    </section>
  );
}

// ─── School Legend Row ────────────────────────────────────────────────
function SchoolLegend({ schools }) {
  return (
    <div className="flex flex-wrap gap-3 mb-2">
      {schools.map((s, i) => (
        <div key={s.id} className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: SCHOOL_COLORS_ARR[i] }} />
          <span className="font-medium text-slate-700">{s.short_name}</span>
          <span className="text-slate-400 text-xs">({s.name})</span>
        </div>
      ))}
    </div>
  );
}

// ─── Delta Badge ──────────────────────────────────────────────────────
function Delta({ value, suffix = '', invert = false }) {
  if (value == null || isNaN(value)) return <span className="text-slate-300 text-xs">—</span>;
  const positive = invert ? value < 0 : value > 0;
  const zero = value === 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded ${
      zero ? 'text-slate-400 bg-slate-100' :
      positive ? 'text-green-700 bg-green-100' : 'text-red-600 bg-red-50'
    }`}>
      {!zero && (positive ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
      {Math.abs(value)}{suffix}
    </span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────
export default function Compare() {
  const { schools, programs, scholarships, livingCosts, tuitionTrend } = useUniversityData();
  const [activeSection, setActiveSection] = useState('all');

  // Build enriched school objects — always all 4
  const data = useMemo(() => schools.map(school => {
    const progs = programs.filter(p => p.school_id === school.id);
    const schols = scholarships.filter(s => s.school_id === school.id);
    const cost = livingCosts.find(c => c.nearby_schools?.includes(school.id));
    const prog = progs[0] ?? null;
    return {
      ...school,
      prog,
      progs,
      schols,
      cost,
      annualTuition: prog?.tuition?.annual_aud ?? null,
      totalTuition: prog?.tuition?.total_aud ?? null,
      maxScholarPct: schols.length
        ? Math.max(...schols.map(s => s.value?.coverage_pct ?? 0))
        : 0,
      maxScholarAmt: schols.find(s => s.value?.amount_aud)?.value?.amount_aud ?? null,
      empRate: school.employment?.graduate_employment_rate_pct ?? null,
      salary: school.employment?.median_starting_salary_aud ?? null,
      distKm: school.location?.distance_to_cbd_km ?? null,
      qs: school.rankings?.qs_world_2025 ?? null,
      weeklyLiving: cost?.total_weekly_estimate?.avg ?? null,
      annualLiving: cost?.total_annual_estimate?.avg ?? null,
      supportScore: (() => {
        const s = school.student_support ?? {};
        return [s.has_vietnamese_community, s.has_international_office, s.has_career_center, s.has_on_campus_housing, s.counseling_services].filter(Boolean).length;
      })(),
    };
  }), [schools, programs, scholarships, livingCosts]);

  // Best values per metric
  const best = useMemo(() => ({
    qs: Math.min(...data.map(d => d.qs ?? Infinity)),
    tuition: Math.min(...data.map(d => d.annualTuition ?? Infinity)),
    scholar: Math.max(...data.map(d => d.maxScholarPct)),
    emp: Math.max(...data.map(d => d.empRate ?? 0)),
    salary: Math.max(...data.map(d => d.salary ?? 0)),
    living: Math.min(...data.map(d => d.weeklyLiving ?? Infinity)),
    support: Math.max(...data.map(d => d.supportScore)),
  }), [data]);

  // ── Chart Data ──────────────────────────────────────────────────────

  // 1. Radar — 6-axis score
  const radarData = useMemo(() => {
    const axes = ['Xếp hạng', 'Học phí↓', 'Học bổng', 'Việc làm', 'Lương', 'Hỗ trợ', 'Gần CBD'];
    return axes.map((subject, i) => {
      const row = { subject };
      data.forEach(d => {
        const score = [
          Math.max(10 - (d.qs ?? 700) / 75, 1),          // QS
          Math.max(10 - ((d.annualTuition ?? 60000) - 38000) / 3000, 1), // Tuition (inv)
          Math.min((d.maxScholarPct ?? 0) / 5, 10),       // Scholarship
          (d.empRate ?? 80) / 10,                         // Employment
          Math.min((d.salary ?? 70000) / 10000, 10),      // Salary
          (d.supportScore / 5) * 10,                      // Support
          Math.max(10 - (d.distKm ?? 30) / 9, 1),         // CBD distance
        ][i];
        row[d.short_name] = parseFloat(score.toFixed(1));
      });
      return row;
    });
  }, [data]);

  // 2. Tuition bar
  const tuitionBarData = useMemo(() =>
    data.map(d => ({
      name: d.short_name,
      'Năm 1': d.annualTuition,
      'Tổng 2 năm': d.totalTuition,
    })), [data]);

  // 3. Cost of Study vs Living (scatter-like grouped bar)
  const studyVsLivingData = useMemo(() =>
    data.map(d => ({
      name: d.short_name,
      'Học phí/năm': d.annualTuition,
      'Sinh hoạt/năm': d.annualLiving,
      'Tổng/năm': (d.annualTuition ?? 0) + (d.annualLiving ?? 0),
    })), [data]);

  // 4. Net cost after scholarship
  const netCostData = useMemo(() =>
    data.map(d => {
      const gross = d.totalTuition ?? 0;
      const scholValue = d.maxScholarPct > 0
        ? Math.round(gross * d.maxScholarPct / 100)
        : (d.maxScholarAmt ? d.maxScholarAmt * 2 : 0);
      const net = gross - scholValue;
      return {
        name: d.short_name,
        'Học phí gốc': gross,
        'Giảm học bổng': scholValue,
        'Còn phải trả': net,
      };
    }), [data]);

  // 5. Employment & Salary
  const empData = useMemo(() =>
    data.map(d => ({
      name: d.short_name,
      'Tỉ lệ việc làm (%)': d.empRate,
      'Lương khởi điểm (k AUD)': Math.round((d.salary ?? 0) / 1000),
    })), [data]);

  // 6. Tuition trend lines — already from hook
  const trendKeys = data.map(d => d.short_name);
  const trendColors = data.map((d, i) => SCHOOL_COLORS_ARR[i]);

  // 7. Weekly living cost breakdown stacked bar
  const livingBreakdownData = useMemo(() =>
    data.map(d => ({
      name: d.short_name,
      'Thuê phòng': d.cost?.costs.rent_shared_room?.avg ?? 0,
      'Ăn uống': (d.cost?.costs.groceries?.avg ?? 0) + (d.cost?.costs.eating_out?.avg ?? 0),
      'Đi lại': d.cost?.costs.transport_opal?.avg ?? 0,
      'Tiện ích & Khác': (d.cost?.costs.utilities_per_person?.avg ?? 0)
        + (d.cost?.costs.internet_per_person?.avg ?? 0)
        + (d.cost?.costs.entertainment_misc?.avg ?? 0),
    })), [data]);

  // 8. Delta table — vs cheapest / vs average
  const avgTuition = Math.round(data.reduce((s, d) => s + (d.annualTuition ?? 0), 0) / data.length);
  const avgEmp = +(data.reduce((s, d) => s + (d.empRate ?? 0), 0) / data.length).toFixed(1);
  const avgSalary = Math.round(data.reduce((s, d) => s + (d.salary ?? 0), 0) / data.length);
  const avgLiving = Math.round(data.reduce((s, d) => s + (d.weeklyLiving ?? 0), 0) / data.length);

  // ROI = salary / (tuition/2 + annualLiving)
  const roiData = useMemo(() =>
    data.map(d => {
      const totalCostPerYear = (d.totalTuition ?? 0) / 2 + (d.annualLiving ?? 0);
      const roi = totalCostPerYear > 0 ? +((d.salary ?? 0) / totalCostPerYear).toFixed(2) : 0;
      return { name: d.short_name, 'ROI Score': roi };
    }), [data]);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* ── Hero ── */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-900 text-white py-16 px-4 relative overflow-hidden">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>
        
        <FadeUp yOffset={30} className="max-w-6xl mx-auto relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <Scale className="opacity-60" size={28} />
            <span className="text-blue-200 font-bold text-sm uppercase tracking-widest">So sánh toàn diện</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold mb-5 leading-tight tracking-tight">
            So sánh 4 Trường IT<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-200">tại Sydney</span>
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg mb-10">
            Phân tích đa chiều về học phí, học bổng, chi phí sống, tỉ lệ việc làm và ROI đầu tư giáo dục — dành cho sinh viên Việt Nam.
          </p>
          {/* Quick Nav */}
          <div className="flex flex-wrap gap-2">
            {[
              ['radar', '🕸️ Radar'],
              ['tuition', '💰 Học phí'],
              ['scholarship', '🎓 Học bổng'],
              ['living', '🏠 Chi phí sống'],
              ['employment', '💼 Việc làm'],
              ['trend', '📈 Xu hướng'],
              ['roi', '🏆 ROI'],
              ['table', '📊 Bảng'],
            ].map(([id, label]) => (
              <button key={id} onClick={() => scrollTo(id)}
                className="text-sm bg-white/10 hover:bg-white/20 border border-white/10 text-white px-5 py-2 rounded-full transition-all font-medium backdrop-blur-sm shadow-sm ring-1 ring-white/5">
                {label}
              </button>
            ))}
          </div>
        </FadeUp>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8 space-y-10">

        {/* School legend / summary cards */}
        <FadeUp delay={0.1} yOffset={20} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {data.map((d, i) => (
            <Link key={d.id} to={`/schools/${d.slug}`}
              className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 pointer-events-none -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-500" style={{ background: SCHOOL_COLORS_ARR[i] }} />
              <div className="flex items-center gap-3 mb-3 relative z-10">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm text-white shadow-md transition-transform group-hover:scale-110"
                  style={{ background: SCHOOL_COLORS_ARR[i] }}>
                  {d.short_name?.slice(0, 3)}
                </div>
                <div className="text-xs font-bold text-slate-500 group-hover:text-slate-800 leading-tight transition-colors">{d.short_name}</div>
              </div>
              <div className="text-xs leading-relaxed text-slate-500 relative z-10">{d.name}</div>
              <div className="mt-3 text-lg font-black relative z-10" style={{ color: SCHOOL_COLORS_ARR[i] }}>
                QS #{d.qs ?? 'N/A'}
              </div>
            </Link>
          ))}
        </FadeUp>

        {/* ── 1. Radar ── */}
        <FadeUp delay={0.2}>
        <Section id="radar" title="Biểu đồ Radar — Đánh giá 7 chiều" subtitle="Thang điểm 0–10 — điểm cao hơn = tốt hơn ở mọi chỉ số" icon={Scale}>
          <SchoolLegend schools={data} />
          <div className="h-[450px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="68%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
                <PolarRadiusAxis domain={[0, 10]} tickCount={3} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip formatter={(v, name) => [v.toFixed(1) + ' / 10', name]} />
                <Legend />
                {data.map((d, i) => (
                  <Radar key={d.id} name={d.short_name} dataKey={d.short_name}
                    stroke={SCHOOL_COLORS_ARR[i]} fill={SCHOOL_COLORS_ARR[i]} fillOpacity={0.18} strokeWidth={2.5} />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
            <strong>Ghi chú cách tính:</strong> Xếp hạng QS được nghịch đảo (rank thấp = điểm cao). Học phí và Khoảng cách CBD cũng nghịch đảo (rẻ hơn/gần hơn = điểm cao hơn). Học bổng và Việc làm tính thuận chiều.
          </div>
        </Section>
        </FadeUp>

        {/* ── 2. Tuition ── */}
        <FadeUp delay={0.1}>
        <Section id="tuition" title="So sánh Học phí" subtitle="Học phí hàng năm và tổng 2 năm (AUD)" icon={DollarSign}>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Bar: annual vs total */}
            <div>
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Học phí/năm & Tổng 2 năm</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tuitionBarData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `$${v / 1000}k`} />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Legend />
                    <Bar dataKey="Năm 1" fill="#2563eb" radius={[6, 6, 0, 0]}>
                      {data.map((d, i) => <Cell key={d.id} fill={SCHOOL_COLORS_ARR[i]} opacity={0.9} />)}
                    </Bar>
                    <Bar dataKey="Tổng 2 năm" fill="#60a5fa" radius={[6, 6, 0, 0]}>
                      {data.map((d, i) => <Cell key={d.id} fill={SCHOOL_COLORS_ARR[i]} opacity={0.4} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Delta table */}
            <div>
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Chênh lệch so với trung bình (<strong>${avgTuition.toLocaleString()}/năm</strong>)</h3>
              <div className="space-y-3">
                {data.map((d, i) => {
                  const diff = (d.annualTuition ?? 0) - avgTuition;
                  const pct = avgTuition ? Math.round((diff / avgTuition) * 100) : 0;
                  const isMin = d.annualTuition === best.tuition;
                  return (
                    <div key={d.id} className={`p-4 rounded-xl border ${isMin ? 'border-green-200 bg-green-50' : 'border-slate-100 bg-slate-50'}`}>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background: SCHOOL_COLORS_ARR[i] }} />
                          <span className="font-bold text-slate-700">{d.short_name}</span>
                          {isMin && <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">Rẻ nhất</span>}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-slate-800">${(d.annualTuition ?? 0).toLocaleString()}</span>
                          <Delta value={pct} suffix="%" invert={true} />
                        </div>
                      </div>
                      <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{
                          width: `${((d.annualTuition ?? 0) / 60000) * 100}%`,
                          background: SCHOOL_COLORS_ARR[i],
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 text-xs text-slate-400 flex items-center gap-1">
                <Info size={13} /> UTS đắt hơn WSU {fmtAud((data.find(d => d.id === 'uts')?.annualTuition ?? 0) - (data.find(d => d.id === 'wsu')?.annualTuition ?? 0))} mỗi năm.
              </div>
            </div>
          </div>
        </Section>
        </FadeUp>

        {/* ── 3. Scholarship & Net Cost ── */}
        <FadeUp delay={0.1}>
        <Section id="scholarship" title="Học bổng & Chi phí thực tế" subtitle="Tính toán số tiền thực phải đóng sau khi được học bổng tốt nhất" icon={Award}>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Stacked: gross vs discount vs net */}
            <div>
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Học phí toàn khóa sau học bổng (AUD)</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={netCostData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `$${v / 1000}k`} />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Legend />
                    <Bar dataKey="Còn phải trả" stackId="a" fill="#2563eb" radius={[4, 4, 0, 0]}>
                      {data.map((d, i) => <Cell key={d.id} fill={SCHOOL_COLORS_ARR[i]} />)}
                    </Bar>
                    <Bar dataKey="Giảm học bổng" stackId="a" fill="#10b981" opacity={0.5} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Scholarship cards */}
            <div>
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Học bổng tốt nhất cho mỗi trường</h3>
              <div className="space-y-3">
                {data.map((d, i) => {
                  const best_schol = d.schols.find(s => s.value?.coverage_pct === d.maxScholarPct) || d.schols[0];
                  return (
                    <div key={d.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: SCHOOL_COLORS_ARR[i] }} />
                          <span className="font-bold text-slate-700 text-sm">{d.short_name}</span>
                        </div>
                        <span className="text-xl font-black" style={{ color: SCHOOL_COLORS_ARR[i] }}>
                          {d.maxScholarPct > 0 ? `${d.maxScholarPct}%` : d.maxScholarAmt ? `$${(d.maxScholarAmt * 2 / 1000).toFixed(0)}k` : '—'}
                        </span>
                      </div>
                      {best_schol && (
                        <p className="text-xs text-slate-500 mt-1 ml-4 line-clamp-2">{best_schol.type}</p>
                      )}
                      {best_schol?.application?.auto_considered && (
                        <span className="ml-4 mt-1 inline-block text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">✓ Tự động xét duyệt</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Section>
        </FadeUp>

        {/* ── 4. Học phí + Sinh hoạt (Total Cost) ── */}
        <FadeUp delay={0.1}>
        <Section id="living" title="Tổng chi phí: Học phí + Sinh hoạt/năm" subtitle="So sánh chi phí toàn bộ khi du học tại mỗi trường" icon={MapPin}>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Grouped bar */}
            <div>
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Chi phí học tập & sống/năm (AUD)</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={studyVsLivingData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `$${v / 1000}k`} />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Legend />
                    <Bar dataKey="Học phí/năm" fill="#2563eb" radius={[4, 4, 0, 0]}>
                      {data.map((d, i) => <Cell key={d.id} fill={SCHOOL_COLORS_ARR[i]} />)}
                    </Bar>
                    <Bar dataKey="Sinh hoạt/năm" fill="#e2e8f0" radius={[4, 4, 0, 0]} opacity={0.8} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekly cost breakdown */}
            <div>
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Sinh hoạt phí/tuần (chi tiết)</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={livingBreakdownData} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `$${v}`} />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Legend />
                    <Bar dataKey="Thuê phòng" stackId="a" fill="#2563eb" />
                    <Bar dataKey="Ăn uống" stackId="a" fill="#f59e0b" />
                    <Bar dataKey="Đi lại" stackId="a" fill="#10b981" />
                    <Bar dataKey="Tiện ích & Khác" stackId="a" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Summary table  */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-xs uppercase">
                  <th className="pb-2 text-left">Trường</th>
                  <th className="pb-2 text-right">HPhí/năm</th>
                  <th className="pb-2 text-right">SHoạt/năm</th>
                  <th className="pb-2 text-right font-bold text-slate-600">Tổng/năm</th>
                  <th className="pb-2 text-right">Chênh (sv TB)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((d, i) => {
                  const total = (d.annualTuition ?? 0) + (d.annualLiving ?? 0);
                  const avgTotal = data.reduce((s, x) => s + (x.annualTuition ?? 0) + (x.annualLiving ?? 0), 0) / data.length;
                  const diff = Math.round(total - avgTotal);
                  return (
                    <tr key={d.id} className="hover:bg-slate-50">
                      <td className="py-3 flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: SCHOOL_COLORS_ARR[i] }} />
                        <span className="font-semibold text-slate-800">{d.short_name}</span>
                      </td>
                      <td className="py-3 text-right">${(d.annualTuition ?? 0).toLocaleString()}</td>
                      <td className="py-3 text-right">${(d.annualLiving ?? 0).toLocaleString()}</td>
                      <td className="py-3 text-right font-bold text-slate-900">${total.toLocaleString()}</td>
                      <td className="py-3 text-right"><Delta value={diff > 0 ? Math.round(diff / 1000) : diff > 0 ? diff : Math.round(diff / 1000)} suffix="k AUD" invert={true} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
        </FadeUp>

        {/* ── 5. Employment & Salary ── */}
        <FadeUp delay={0.1}>
        <Section id="employment" title="Tỉ lệ Việc làm & Lương khởi điểm" subtitle="So sánh triển vọng nghề nghiệp sau tốt nghiệp" icon={Briefcase}>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Dual bar */}
            <div>
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Tỉ lệ việc làm (%) & Lương TB (k AUD)</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={empData} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[75, 95]} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `${v}k`} />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="Tỉ lệ việc làm (%)" fill="#2563eb" radius={[4, 4, 0, 0]}>
                      {data.map((d, i) => <Cell key={d.id} fill={SCHOOL_COLORS_ARR[i]} />)}
                      <LabelList dataKey="Tỉ lệ việc làm (%)" position="top" formatter={v => `${v}%`} style={{ fontSize: 11, fill: '#475569', fontWeight: 700 }} />
                    </Bar>
                    <Bar yAxisId="right" dataKey="Lương khởi điểm (k AUD)" fill="#6366f1" radius={[4, 4, 0, 0]} opacity={0.75}>
                      {data.map((d, i) => <Cell key={d.id} fill={SCHOOL_COLORS_ARR[i]} opacity={0.4} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Delta cards */}
            <div>
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Chênh lệch so với trung bình ({avgSalary.toLocaleString()} AUD)</h3>
              <div className="space-y-3">
                {data.map((d, i) => {
                  const salaryDiff = (d.salary ?? 0) - avgSalary;
                  const empDiff = +((d.empRate ?? 0) - avgEmp).toFixed(1);
                  return (
                    <div key={d.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background: SCHOOL_COLORS_ARR[i] }} />
                          <span className="font-bold text-slate-700">{d.short_name}</span>
                          {d.salary === best.salary && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">Lương cao nhất</span>}
                        </div>
                        <span className="text-lg font-black" style={{ color: SCHOOL_COLORS_ARR[i] }}>
                          ${((d.salary ?? 0) / 1000).toFixed(0)}k
                        </span>
                      </div>
                      <div className="flex gap-4 text-xs text-slate-500">
                        <div>Lương: <Delta value={Math.round(salaryDiff / 1000)} suffix="k AUD" /></div>
                        <div>Việc làm: <Delta value={empDiff} suffix="%" /></div>
                        <div className="ml-auto">Emp rate: <strong>{d.empRate}%</strong></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Section>
        </FadeUp>

        {/* ── 6. Tuition Trend ── */}
        <FadeUp delay={0.1}>
        <Section id="trend" title="Xu hướng Học phí 2022–2026" subtitle="Theo dõi mức tăng học phí hàng năm của từng trường" icon={TrendingUp}>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tuitionTrend} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `$${v / 1000}k`} domain={['auto', 'auto']} />
                <Tooltip formatter={(v) => [`$${v.toLocaleString()} AUD`, '']} />
                <Legend />
                {trendKeys.map((key, i) => (
                  <Line key={key} type="monotone" dataKey={key} stroke={trendColors[i]} strokeWidth={2.5}
                    dot={{ r: 5, fill: trendColors[i], strokeWidth: 0 }} activeDot={{ r: 8, strokeWidth: 0 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          {/* YoY increase summary */}
          <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
            {data.map((d, i) => {
              const prog = d.prog;
              if (!prog?.tuition_trend) return null;
              const trend = prog.tuition_trend;
              const first = trend[0]?.annual_aud;
              const last = trend[trend.length - 1]?.annual_aud;
              const totalIncrease = last - first;
              const pct = first ? Math.round((totalIncrease / first) * 100) : 0;
              return (
                <div key={d.id} className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-center">
                  <div className="text-xs font-semibold text-slate-400 mb-1">{d.short_name}</div>
                  <div className="text-lg font-black" style={{ color: SCHOOL_COLORS_ARR[i] }}>+{pct}%</div>
                  <div className="text-xs text-slate-500">tăng 2022–2026</div>
                  <div className="text-xs text-slate-400 mt-1">+${totalIncrease.toLocaleString()}/năm</div>
                </div>
              );
            })}
          </div>
        </Section>
        </FadeUp>

        {/* ── 7. ROI Score ── */}
        <FadeUp delay={0.1}>
        <Section id="roi" title="ROI — Tỷ suất hoàn vốn giáo dục" subtitle="Lương khởi điểm / Tổng chi phí học + sống mỗi năm (cao hơn = tốt hơn)" icon={TrendingUp}>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roiData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `${v}x`} domain={[0, 'auto']} />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 13, fontWeight: 600 }} width={40} />
                  <Tooltip formatter={v => [`${v}x`, 'ROI Score']} />
                  <Bar dataKey="ROI Score" radius={[0, 6, 6, 0]}>
                    {roiData.map((_, i) => <Cell key={i} fill={SCHOOL_COLORS_ARR[i]} />)}
                    <LabelList dataKey="ROI Score" position="right" formatter={v => `${v}x`}
                      style={{ fontSize: 13, fill: '#475569', fontWeight: 700 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                <strong>ROI Score</strong> = Lương khởi điểm ÷ (Học phí/năm + Chi phí sống/năm)
              </p>
              {roiData.map((r, i) => {
                const d = data[i];
                const maxRoi = Math.max(...roiData.map(x => x['ROI Score']));
                const isMax = r['ROI Score'] === maxRoi;
                return (
                  <div key={r.name} className={`p-4 rounded-xl border ${isMax ? 'border-purple-200 bg-purple-50' : 'border-slate-100 bg-slate-50'}`}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: SCHOOL_COLORS_ARR[i] }} />
                        <span className="font-bold text-slate-700">{d.short_name}</span>
                        {isMax && <span className="text-xs bg-purple-500 text-white px-2 py-0.5 rounded-full">ROI cao nhất</span>}
                      </div>
                      <span className="text-xl font-black" style={{ color: SCHOOL_COLORS_ARR[i] }}>{r['ROI Score']}x</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1 ml-4">
                      ${(d.salary ?? 0).toLocaleString()} lương ÷ ${((d.annualTuition ?? 0) + (d.annualLiving ?? 0)).toLocaleString()} chi phí/năm
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Section>
        </FadeUp>

        {/* ── 8. Full Comparison Table ── */}
        <FadeUp delay={0.1}>
        <Section id="table" title="Bảng So sánh Đầy đủ" subtitle="Tất cả các chỉ số quan trọng — 4 trường cùng lúc" icon={Scale}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b-2 border-slate-200">
                  <th className="text-left p-4 font-semibold text-slate-500 w-52">Tiêu chí</th>
                  {data.map((d, i) => (
                    <th key={d.id} className="p-4 min-w-[160px] text-center border-l border-slate-100">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-8 h-8 rounded-xl text-white font-black text-xs flex items-center justify-center shadow"
                          style={{ background: SCHOOL_COLORS_ARR[i] }}>
                          {d.short_name?.slice(0, 3)}
                        </div>
                        <span className="font-bold text-slate-800 text-xs">{d.short_name}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { label: 'QS World 2025', fn: d => `#${d.qs ?? 'N/A'}`, bestFn: d => d.qs === best.qs },
                  { label: 'Học phí/năm (gốc)', fn: d => fmtAud(d.annualTuition), bestFn: d => d.annualTuition === best.tuition },
                  { label: 'Học bổng tốt nhất', fn: d => d.maxScholarPct > 0 ? `${d.maxScholarPct}% học phí` : d.maxScholarAmt ? `$${d.maxScholarAmt.toLocaleString()}/năm` : '—', bestFn: d => d.maxScholarPct === best.scholar },
                  { 
                    label: 'Học phí/năm (SAU GIẢM)', 
                    fn: d => {
                      const gross = d.annualTuition ?? 0;
                      const discount = d.maxScholarPct > 0 ? (gross * d.maxScholarPct / 100) : (d.maxScholarAmt ?? 0);
                      return fmtAud(Math.round(gross - discount));
                    }, 
                    bestFn: d => {
                      const nets = data.map(x => (x.annualTuition ?? 0) - (x.maxScholarPct > 0 ? ((x.annualTuition ?? 0) * x.maxScholarPct / 100) : (x.maxScholarAmt ?? 0)));
                      const myNet = (d.annualTuition ?? 0) - (d.maxScholarPct > 0 ? ((d.annualTuition ?? 0) * d.maxScholarPct / 100) : (d.maxScholarAmt ?? 0));
                      return myNet === Math.min(...nets);
                    }
                  },
                  { label: 'Học phí 2 năm (gốc)', fn: d => fmtAud(d.totalTuition), bestFn: d => d.totalTuition === Math.min(...data.map(x => x.totalTuition ?? Infinity)) },
                  { label: 'IELTS tối thiểu', fn: d => d.admission?.english_requirements?.ielts_overall ?? 'N/A' },
                  { label: 'Khoảng cách CBD', fn: d => `${d.distKm} km`, bestFn: d => d.distKm === best.living },
                  { label: 'Đến CBD (phút)', fn: d => `${d.cost?.transport_to_cbd_min ?? 'N/A'} phút` },
                  { label: 'Tỉ lệ việc làm', fn: d => fmtPct(d.empRate), bestFn: d => d.empRate === best.emp },
                  { label: 'Lương khởi điểm TB', fn: d => fmtAud(d.salary), bestFn: d => d.salary === best.salary },
                  { label: 'Chi phí sống/tuần', fn: d => d.weeklyLiving ? `$${d.weeklyLiving}` : 'N/A', bestFn: d => d.weeklyLiving === best.living },
                  { 
                    label: 'Sinh hoạt/tuần (nếu làm 24h)', 
                    fn: d => {
                      const income = 24 * 24.10; // min wage in Aus is ~24.10
                      const net = (d.weeklyLiving ?? 0) - income;
                      return net > 0 ? `Âm $${Math.round(net)} (phải bù)` : `Dư $${Math.round(Math.abs(net))}`;
                    }, 
                    bestFn: d => {
                      const income = 24 * 24.10;
                      const nets = data.map(x => (x.weeklyLiving ?? 0) - income);
                      return ((d.weeklyLiving ?? 0) - income) === Math.min(...nets);
                    }
                  },
                  { label: 'Chi phí sống/năm', fn: d => fmtAud(d.annualLiving), bestFn: d => d.annualLiving === Math.min(...data.map(x => x.annualLiving ?? Infinity)) },
                  { label: 'Điểm hỗ trợ SV', fn: d => `${d.supportScore}/5`, bestFn: d => d.supportScore === best.support },
                  { label: 'Internship', fn: d => d.employment?.has_internship_program ? '✓ Có' : '✗ Không' },
                  { label: 'Ký túc xá', fn: d => d.student_support?.has_on_campus_housing ? '✓ Có' : '✗ Không' },
                  { label: 'ROI Score', fn: d => `${roiData.find(r => r.name === d.short_name)?.['ROI Score'] ?? '—'}x`, bestFn: d => {
                    const myRoi = roiData.find(r => r.name === d.short_name)?.['ROI Score'] ?? 0;
                    return myRoi === Math.max(...roiData.map(r => r['ROI Score']));
                  }},
                ].map(({ label, fn, bestFn }) => (
                  <tr key={label} className="hover:bg-slate-50/60 transition-colors">
                    <td className={`p-4 font-medium border-r border-slate-100 ${label.includes('SAU GIẢM') || label.includes('24h') ? 'bg-amber-50/50 text-amber-800' : 'bg-slate-50/30 text-slate-600'}`}>{label}</td>
                    {data.map((d, i) => {
                      const isBest = bestFn?.(d) ?? false;
                      const isHighlightRow = label.includes('SAU GIẢM') || label.includes('24h');
                      return (
                        <td key={d.id} className={`p-4 text-center border-l ${isHighlightRow ? 'border-amber-100/50 bg-amber-50/20' : 'border-slate-100'} ${isBest ? (isHighlightRow ? 'bg-amber-100/40 font-bold text-green-700' : 'bg-green-50 font-bold text-green-700') : 'text-slate-700'}`}>
                          {fn(d)}
                          {isBest && <span className="block text-[10px] uppercase font-bold tracking-wider mt-1 text-green-500 opacity-80 border border-green-200 bg-white/50 rounded-full w-max mx-auto px-2">✦ Tốt nhất</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        </FadeUp>

        {/* Final CTA */}
        <FadeUp delay={0.2} yOffset={30}>
        <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-800 text-white rounded-3xl p-10 text-center shadow-xl relative overflow-hidden">
          {/* subtle pattern */}
          <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <div className="relative z-10">
            <h3 className="text-3xl font-extrabold mb-3">Bạn đã sẵn sàng chọn trường?</h3>
            <p className="text-blue-100 mb-8 max-w-xl mx-auto text-lg">Xem chi tiết từng trường hoặc tính toán cấu trúc chi phí sinh hoạt của bạn một cách cụ thể.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/schools" className="bg-white text-blue-700 font-bold px-8 py-3.5 rounded-full hover:bg-blue-50 hover:scale-105 transition-all shadow border border-white/50">
                Xem chi tiết từng trường →
              </Link>
              <Link to="/living-costs" className="bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold px-8 py-3.5 rounded-full hover:bg-white/20 transition-all">
                Tính chi phí sống
              </Link>
            </div>
          </div>
        </div>
        </FadeUp>

      </div>
    </div>
  );
}
