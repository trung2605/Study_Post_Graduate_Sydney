import React from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

export default function FilterBar({ searchTerm, setSearchTerm, selectedSuburb, setSelectedSuburb, suburbs }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8 flex flex-col md:flex-row gap-4 items-center">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search by university name..." 
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <div className="flex items-center gap-2 w-full md:w-auto">
        <SlidersHorizontal className="text-slate-400" size={20} />
        <select 
          className="bg-slate-50 border border-slate-200 text-slate-700 py-2 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 flex-1 md:w-48 appearance-none"
          value={selectedSuburb}
          onChange={(e) => setSelectedSuburb(e.target.value)}
        >
          <option value="">All Suburbs</option>
          {suburbs.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
