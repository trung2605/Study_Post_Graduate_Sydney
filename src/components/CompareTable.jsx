import React from 'react';
import { useUniversityData } from '../hooks/useUniversityData';
import { CheckCircle2, XCircle, Award } from 'lucide-react';

const ROWS = [
  { label: 'QS World Rank 2025' },
  { label: 'Địa điểm' },
  { label: 'Khoảng cách CBD' },
  { label: 'Học phí/năm (AUD)' },
  { label: 'Học phí tổng 2 năm' },
  { label: 'Học bổng tốt nhất' },
  { label: 'IELTS tối thiểu' },
  { label: 'Tỉ lệ có việc làm' },
  { label: 'Lương khởi điểm TT' },
  { label: 'Internship' },
  { label: 'Co-op Program' },
  { label: 'Kỳ khai giảng' },
];

export default function CompareTable({ schoolIds, removeSchool }) {
  const { getSchoolById } = useUniversityData();

  if (!schoolIds || schoolIds.length === 0) {
    return <div className="text-center py-12 text-slate-500">Chưa chọn trường nào để so sánh.</div>;
  }

  const compareData = schoolIds.map(id => getSchoolById(id)).filter(Boolean);

  // Find best values for highlighting
  const minTuition = Math.min(
    ...compareData.map(s => {
      const progs = s.programs || [];
      return progs.length ? Math.min(...progs.map(p => p.tuition?.annual_aud ?? Infinity)) : Infinity;
    })
  );
  const maxEmpRate = Math.max(...compareData.map(s => s.employment?.graduate_employment_rate_pct ?? 0));
  const maxScholarship = Math.max(...compareData.map(s => {
    const schols = s.scholarships || [];
    return schols.length ? Math.max(...schols.map(sc => sc.value?.coverage_pct ?? 0)) : 0;
  }));

  const getCellClass = (isHighlight) =>
    `p-4 border-l border-slate-100 ${isHighlight ? 'bg-green-50 font-semibold text-green-700' : ''}`;

  return (
    <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-slate-200">
      <table className="w-full text-left border-collapse">
        {/* Header */}
        <thead>
          <tr className="border-b-2 border-slate-200 bg-slate-50 sticky top-0 z-10">
            <th className="p-4 font-semibold text-slate-500 w-48">Tiêu chí</th>
            {compareData.map(school => {
              const isBestValue = (() => {
                const progs = school.programs || [];
                const annual = progs.length ? Math.min(...progs.map(p => p.tuition?.annual_aud ?? Infinity)) : Infinity;
                return annual === minTuition;
              })();
              return (
                <th key={school.id} className="p-4 min-w-[210px] border-l border-slate-100 relative align-top">
                  <button
                    onClick={() => removeSchool(school.id)}
                    className="absolute top-2 right-2 text-slate-300 hover:text-red-400 transition-colors"
                    title="Xoá khỏi so sánh"
                  >
                    <XCircle size={20} />
                  </button>
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-black text-sm mb-2 shadow">
                    {school.short_name?.slice(0,3)}
                  </div>
                  <div className="font-bold text-slate-800 text-sm leading-tight mb-1 pr-5">{school.name}</div>
                  {isBestValue && (
                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-semibold mt-1">
                      <Award size={12} /> Best Value
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-sm">
          {/* QS Rank */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">QS World Rank 2025</td>
            {compareData.map(school => (
              <td key={school.id} className="p-4 border-l border-slate-100 font-semibold text-slate-800">
                #{school.rankings?.qs_world_2025 ?? 'N/A'}
              </td>
            ))}
          </tr>

          {/* Location */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Địa điểm campus</td>
            {compareData.map(school => (
              <td key={school.id} className="p-4 border-l border-slate-100">
                {school.location?.suburb}
                <span className="block text-xs text-slate-400">{school.location?.state}</span>
              </td>
            ))}
          </tr>

          {/* Distance to CBD */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Khoảng cách CBD</td>
            {compareData.map(school => (
              <td key={school.id} className="p-4 border-l border-slate-100">
                {school.location?.distance_to_cbd_km} km
              </td>
            ))}
          </tr>

          {/* Annual Tuition */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Học phí/năm</td>
            {compareData.map(school => {
              const progs = school.programs || [];
              const annual = progs.length ? Math.min(...progs.map(p => p.tuition?.annual_aud ?? 0)) : null;
              const isBest = annual === minTuition;
              return (
                <td key={school.id} className={getCellClass(isBest)}>
                  {annual ? `$${annual.toLocaleString()} AUD` : 'N/A'}
                  {isBest && <span className="ml-1 text-xs">✓ thấp nhất</span>}
                </td>
              );
            })}
          </tr>

          {/* Total 2-year Tuition */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Tổng học phí 2 năm</td>
            {compareData.map(school => {
              const progs = school.programs || [];
              const total = progs.length ? Math.min(...progs.map(p => p.tuition?.total_aud ?? 0)) : null;
              return (
                <td key={school.id} className="p-4 border-l border-slate-100">
                  {total ? `$${total.toLocaleString()} AUD` : 'N/A'}
                </td>
              );
            })}
          </tr>

          {/* Best Scholarship */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Học bổng tốt nhất</td>
            {compareData.map(school => {
              const schols = school.scholarships || [];
              const bestSchol = schols.reduce((best, s) =>
                (s.value?.coverage_pct ?? 0) > (best?.value?.coverage_pct ?? 0) ? s : best, null);
              const isBest = (bestSchol?.value?.coverage_pct ?? 0) === maxScholarship && maxScholarship > 0;
              return (
                <td key={school.id} className={getCellClass(isBest)}>
                  {bestSchol ? (
                    <div>
                      <div className="font-medium text-blue-600">
                        {bestSchol.value?.coverage_pct ? `${bestSchol.value.coverage_pct}% học phí` :
                          bestSchol.value?.amount_aud ? `$${bestSchol.value.amount_aud.toLocaleString()}/năm` : 'Có học bổng'}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 leading-snug">{bestSchol.type}</div>
                    </div>
                  ) : 'Không có'}
                </td>
              );
            })}
          </tr>

          {/* IELTS */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">IELTS (overall / min band)</td>
            {compareData.map(school => (
              <td key={school.id} className="p-4 border-l border-slate-100">
                {school.admission?.english_requirements?.ielts_overall ?? 'N/A'}
                <span className="text-slate-400 text-xs block">min band: {school.admission?.english_requirements?.ielts_min_band}</span>
              </td>
            ))}
          </tr>

          {/* Employment Rate */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Tỉ lệ có việc làm</td>
            {compareData.map(school => {
              const rate = school.employment?.graduate_employment_rate_pct;
              const isBest = rate === maxEmpRate;
              return (
                <td key={school.id} className={getCellClass(isBest)}>
                  {rate}%{isBest && <span className="ml-1 text-xs">✓ cao nhất</span>}
                </td>
              );
            })}
          </tr>

          {/* Median Salary */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Lương khởi điểm trung bình</td>
            {compareData.map(school => (
              <td key={school.id} className="p-4 border-l border-slate-100">
                ${(school.employment?.median_starting_salary_aud ?? 0).toLocaleString()} AUD
              </td>
            ))}
          </tr>

          {/* Internship */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Chương trình Internship</td>
            {compareData.map(school => (
              <td key={school.id} className="p-4 border-l border-slate-100">
                {school.employment?.has_internship_program
                  ? <CheckCircle2 size={20} className="text-green-500" />
                  : <XCircle size={20} className="text-slate-300" />}
              </td>
            ))}
          </tr>

          {/* Co-op */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Co-op Program</td>
            {compareData.map(school => (
              <td key={school.id} className="p-4 border-l border-slate-100">
                {school.employment?.has_co_op_program
                  ? <CheckCircle2 size={20} className="text-green-500" />
                  : <XCircle size={20} className="text-slate-300" />}
              </td>
            ))}
          </tr>

          {/* Intakes */}
          <tr className="hover:bg-slate-50/60 transition-colors">
            <td className="p-4 font-medium text-slate-600 bg-slate-50/40">Kỳ khai giảng</td>
            {compareData.map(school => {
              const intakes = school.admission?.intakes || [];
              return (
                <td key={school.id} className="p-4 border-l border-slate-100">
                  <div className="flex flex-wrap gap-1">
                    {intakes.map(i => (
                      <span key={i} className="text-xs bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded-full">{i}</span>
                    ))}
                  </div>
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
