import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useUniversityData } from '../hooks/useUniversityData';

const SCHOOL_COLORS = {
  WSU: '#2563eb',
  MQ:  '#10b981',
  UOW: '#f59e0b',
  UTS: '#6366f1',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-sm min-w-40">
      <p className="font-bold text-slate-700 mb-2">Năm {label}</p>
      {payload.map(entry => (
        <div key={entry.dataKey} className="flex justify-between gap-4">
          <span style={{ color: entry.stroke }} className="font-medium">{entry.dataKey}</span>
          <span>${entry.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default function TuitionTimeline() {
  const { tuitionTrend } = useUniversityData();
  const schoolKeys = Object.keys(SCHOOL_COLORS);

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={tuitionTrend} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={val => `$${val / 1000}k`}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 1, strokeDasharray: '5 5' }} />
          <Legend
            formatter={val => <span style={{ color: '#64748b', fontSize: 12 }}>{val}</span>}
          />
          {schoolKeys.map(key => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={SCHOOL_COLORS[key]}
              strokeWidth={2.5}
              dot={{ r: 4, fill: SCHOOL_COLORS[key], strokeWidth: 0 }}
              activeDot={{ r: 7, strokeWidth: 0 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
