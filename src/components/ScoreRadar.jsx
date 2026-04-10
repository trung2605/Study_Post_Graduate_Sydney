import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useUniversityData } from '../hooks/useUniversityData';

export default function ScoreRadar({ schoolIds }) {
  const { getSchoolById } = useUniversityData();

  if (!schoolIds || schoolIds.length === 0) return null;

  const compareData = schoolIds.map(id => getSchoolById(id)).filter(Boolean);
  const colors = ['#2563eb', '#10b981', '#f59e0b', '#6366f1'];

  // 6 axes (all scored 0–10):
  // 1. QS Rank   — rank 50 → 10, rank 700 → ~2
  // 2. Affordability — AUD 40k → 10, AUD 60k → 4
  // 3. Scholarship   — 50% → 10, 10% → 2
  // 4. Employment    — 90% → 9, 80% → 8
  // 5. Centrality    — 1km → 10, 80km → 1
  // 6. Support       — booleans: sum of support factors / 5 * 10

  const chartData = [
    { subject: 'Xếp hạng QS' },
    { subject: 'Học phí\n(tiết kiệm)' },
    { subject: 'Học bổng' },
    { subject: 'Việc làm' },
    { subject: 'Gần CBD' },
    { subject: 'Hỗ trợ SV' },
  ];

  compareData.forEach(school => {
    const key = school.short_name;

    // 1. QS rank
    const qs = school.rankings?.qs_world_2025 ?? 700;
    chartData[0][key] = parseFloat(Math.max(10 - (qs / 80), 1).toFixed(1));

    // 2. Affordability (annual tuition)
    const progs = school.programs || [];
    const annual = progs.length ? Math.min(...progs.map(p => p.tuition?.annual_aud ?? 60000)) : 60000;
    chartData[1][key] = parseFloat(Math.max(10 - ((annual - 38000) / 3000), 1).toFixed(1));

    // 3. Scholarships
    const schols = school.scholarships || [];
    const maxCov = schols.length ? Math.max(...schols.map(s => s.value?.coverage_pct ?? 0)) : 0;
    chartData[2][key] = parseFloat(Math.min(maxCov / 5, 10).toFixed(1));

    // 4. Employment
    const emp = school.employment?.graduate_employment_rate_pct ?? 80;
    chartData[3][key] = parseFloat((emp / 10).toFixed(1));

    // 5. Centrality (distance to CBD)
    const dist = school.location?.distance_to_cbd_km ?? 30;
    chartData[4][key] = parseFloat(Math.max(10 - (dist / 10), 1).toFixed(1));

    // 6. Student Support (boolean flags)
    const sup = school.student_support ?? {};
    const supportScore = [
      sup.has_vietnamese_community,
      sup.has_international_office,
      sup.has_career_center,
      sup.has_on_campus_housing,
      sup.counseling_services,
    ].filter(Boolean).length;
    chartData[5][key] = parseFloat(((supportScore / 5) * 10).toFixed(1));
  });

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="68%" data={chartData}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
          />
          <PolarRadiusAxis angle={30} domain={[0, 10]} tickCount={3} tick={{ fill: '#94a3b8', fontSize: 10 }} />
          <Tooltip formatter={(val, name) => [val.toFixed(1), name]} />
          <Legend />
          {compareData.map((s, idx) => (
            <Radar
              key={s.id}
              name={s.short_name}
              dataKey={s.short_name}
              stroke={colors[idx]}
              fill={colors[idx]}
              fillOpacity={0.25}
              strokeWidth={2}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
