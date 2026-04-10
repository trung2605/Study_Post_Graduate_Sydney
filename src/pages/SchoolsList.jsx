import React, { useState, useMemo } from 'react';
import { useUniversityData } from '../hooks/useUniversityData';
import SchoolCard from '../components/SchoolCard';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FadeUp, StaggerContainer, StaggerItem } from '../components/ui/Animations';

export default function SchoolsList() {
  const { schools } = useUniversityData();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSuburb, setSelectedSuburb] = useState('');

  const suburbs = useMemo(() => [...new Set(schools.map(s => s.location?.suburb))].filter(Boolean).sort(), [schools]);

  const filteredSchools = useMemo(() => {
    return schools.filter(school => {
      const matchSearch = school.name.toLowerCase().includes(searchTerm.toLowerCase())
        || school.short_name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchSuburb = !selectedSuburb || school.location?.suburb === selectedSuburb;
      return matchSearch && matchSuburb;
    });
  }, [schools, searchTerm, selectedSuburb]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedSuburb('');
  };
  const hasFilters = searchTerm || selectedSuburb;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Page header */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-3">Danh sách trường IT</h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          So sánh các chương trình Thạc sĩ IT & AI tại Sydney. Chọn trường để thêm vào bảng so sánh.
        </p>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-8 flex flex-col md:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên trường..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition text-sm"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <SlidersHorizontal className="text-slate-400 flex-shrink-0" size={18} />
          <select
            className="bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 w-full md:w-52 text-sm"
            value={selectedSuburb}
            onChange={e => setSelectedSuburb(e.target.value)}
          >
            <option value="">Tất cả địa điểm</option>
            {suburbs.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 whitespace-nowrap transition"
          >
            <X size={15} /> Xoá lọc
          </button>
        )}
      </div>

      {/* Grid */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {filteredSchools.length > 0
          ? filteredSchools.map(school => (
              <StaggerItem key={school.id}>
                <SchoolCard school={school} />
              </StaggerItem>
            ))
          : (
            <div className="col-span-full py-24 text-center text-slate-500">
              <Search className="mx-auto mb-3 text-slate-300" size={40} />
              <p className="font-medium">Không tìm thấy trường nào phù hợp.</p>
              <button onClick={clearFilters} className="mt-4 text-blue-600 text-sm hover:underline">Xoá bộ lọc</button>
            </div>
          )
        }
      </StaggerContainer>
    </div>
  );
}
