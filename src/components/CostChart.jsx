import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';

const COLORS = {
  rent: '#2563eb',
  food: '#f59e0b',
  transport: '#10b981',
  misc: '#6366f1',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  const total = payload.reduce((sum, entry) => sum + (entry.value || 0), 0);
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-bold text-slate-800 mb-2">{label}</p>
      {payload.map(entry => (
        <div key={entry.name} className="flex justify-between gap-6">
          <span style={{ color: entry.fill }}>{entry.name}</span>
          <span className="font-medium">${entry.value}/tuần</span>
        </div>
      ))}
      <div className="border-t border-slate-100 mt-1 pt-1 flex justify-between font-bold">
        <span>Tổng</span><span>${total}/tuần</span>
      </div>
    </div>
  );
};

export default function CostChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 5 }} barSize={48}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="suburb"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            tickFormatter={val => `$${val}`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc', radius: 8 }} />
          <Legend
            formatter={(val) => <span style={{ color: '#64748b', fontSize: 12 }}>{val}</span>}
          />
          <Bar dataKey="rent" stackId="a" fill={COLORS.rent} name="Thuê nhà (shared)" radius={[0, 0, 4, 4]} />
          <Bar dataKey="food" stackId="a" fill={COLORS.food} name="Ăn uống/đi chợ" />
          <Bar dataKey="transport" stackId="a" fill={COLORS.transport} name="Đi lại (Opal)" />
          <Bar dataKey="misc" stackId="a" fill={COLORS.misc} name="Tiện ích & Khác" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
