import React from 'react';
import { useCompareContext } from '../context/CompareContext';
import { useUniversityData } from '../hooks/useUniversityData';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, CheckSquare, Square, GraduationCap, Star } from 'lucide-react';

// Derive "best value" as school with lowest annual tuition among selected data
function getBestValueLabel(school, programs) {
  const prog = programs.find(p => p.school_id === school.id);
  return school.tags?.includes('best-value') || prog?.tuition?.annual_aud <= 42000;
}

export default function SchoolCard({ school }) {
  const { selectedSchools, toggleSchool } = useCompareContext();
  const { programs } = useUniversityData();
  const isSelected = selectedSchools.includes(school.id);
  const isBestValue = getBestValueLabel(school, programs);

  // Derive display values from new schema
  const qsRank = school.rankings?.qs_world_2025;
  const suburb = school.location?.suburb;
  const distKm = school.location?.distance_to_cbd_km;
  const empRate = school.employment?.graduate_employment_rate_pct;
  const hasInternship = school.employment?.has_internship_program;

  // Get lowest annual tuition for this school from programs
  const schoolProgs = programs.filter(p => p.school_id === school.id);
  const minTuition = schoolProgs.length > 0
    ? Math.min(...schoolProgs.map(p => p.tuition?.annual_aud ?? Infinity))
    : null;

  return (
    <div className="relative bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-100 overflow-hidden transition-all duration-300 transform hover:-translate-y-1 flex flex-col">
      {/* Hero Banner */}
      <div className="h-36 w-full overflow-hidden relative bg-slate-900 flex items-center justify-center group-hover:scale-[1.02] transition-transform duration-500"
           style={{ backgroundImage: `url(${school.hero_image_url})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-slate-900/40" />
        <img
          src={school.logo_url}
          alt={school.short_name}
          className="relative z-10 h-16 w-auto object-contain drop-shadow-md mix-blend-screen opacity-90"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'block';
          }}
        />
        <span className="relative z-10 text-5xl font-extrabold text-white/30 tracking-widest uppercase select-none mix-blend-overlay hidden">
          {school.short_name}
        </span>
        <div className="absolute top-3 right-3 flex gap-2 z-20">
          {isBestValue && (
            <span className="bg-emerald-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-md shadow uppercase tracking-wide">Best Value</span>
          )}
          {qsRank && (
            <span className="bg-blue-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-md shadow uppercase tracking-wide">QS #{qsRank}</span>
          )}
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        {/* School Name */}
        <h3 className="font-bold text-[17px] text-slate-800 leading-tight mb-4 group-hover:text-blue-600 transition-colors">
          <Link to={`/schools/${school.slug}`} className="before:absolute before:inset-0">
            {school.name}
          </Link>
        </h3>

        {/* Info grid */}
        <div className="space-y-2.5 mb-5 flex-1 relative z-10">
          <div className="flex items-center text-sm text-slate-600">
            <MapPin size={15} className="mr-2 flex-shrink-0 text-slate-400" />
            <span>{suburb} · {distKm} km đến CBD</span>
          </div>
          <div className="flex items-center text-sm text-slate-600">
            <Briefcase size={15} className="mr-2 flex-shrink-0 text-slate-400" />
            <span>Tỉ lệ có việc làm: <strong>{empRate}%</strong></span>
          </div>
          {minTuition && (
            <div className="flex items-center text-sm text-slate-600">
              <GraduationCap size={15} className="mr-2 flex-shrink-0 text-slate-400" />
              <span>Từ <strong className="text-blue-600 font-bold">${minTuition.toLocaleString()}</strong> AUD/năm</span>
            </div>
          )}
          <div className="flex items-center text-sm text-slate-600">
            <Star size={15} className="mr-2 flex-shrink-0 text-slate-400" />
            <span>{hasInternship ? 'Có chương trình Internship' : 'Không có Internship'}</span>
          </div>
        </div>

        {/* Intake badges */}
        {schoolProgs[0]?.intakes && (
          <div className="flex gap-1.5 flex-wrap mb-5 relative z-10">
            {schoolProgs[0].intakes.map(intake => (
              <span key={intake} className="text-[11px] bg-slate-50 text-slate-500 border border-slate-200 px-2.5 py-0.5 rounded-md font-medium uppercase tracking-wide">
                {intake}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 relative z-10">
          <button
            onClick={(e) => { e.preventDefault(); toggleSchool(school.id); }}
            className={`flex items-center text-sm font-medium transition-colors cursor-pointer ${isSelected ? 'text-blue-600' : 'text-slate-400 hover:text-slate-800'}`}
          >
            {isSelected ? <CheckSquare size={17} className="mr-1.5" /> : <Square size={17} className="mr-1.5" />}
            {isSelected ? 'Đang so sánh' : 'So sánh'}
          </button>
          <span className="text-sm font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 duration-300">
            Chi tiết →
          </span>
        </div>
      </div>
    </div>
  );
}
