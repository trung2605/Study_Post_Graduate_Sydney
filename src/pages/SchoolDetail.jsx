import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useUniversityData } from '../hooks/useUniversityData';
import { useCompareContext } from '../context/CompareContext';
import { MapPin, Globe, Star, CheckCircle2, XCircle, CheckSquare, Square, ExternalLink, Info } from 'lucide-react';
import { FadeUp, StaggerContainer, StaggerItem } from '../components/ui/Animations';

export default function SchoolDetail() {
  const { slug } = useParams();
  const { getSchoolBySlug } = useUniversityData();
  const { selectedSchools, toggleSchool } = useCompareContext();
  const school = getSchoolBySlug(slug);

  if (!school) return (
    <div className="p-20 text-center text-slate-500">
      Không tìm thấy trường. <Link to="/schools" className="text-blue-600 underline">Quay lại danh sách</Link>
    </div>
  );

  const isComparing = selectedSchools.includes(school.id);
  const qsRank = school.rankings?.qs_world_2025;
  const suburb = school.location?.suburb;
  const empRate = school.employment?.graduate_employment_rate_pct;

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header Banner */}
      <div className="relative h-80 bg-slate-900 overflow-hidden text-white flex items-center pt-10"
           style={{ backgroundImage: `url(${school.hero_image_url})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-slate-900/40" />
        <FadeUp yOffset={20} className="w-full max-w-6xl mx-auto px-4 z-10">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-5 w-full">
            {/* Logo */}
            <div className="w-24 h-24 rounded-2xl bg-white shadow-xl flex items-center justify-center flex-shrink-0 p-3 overflow-hidden border border-white/20 relative">
              <img
                src={school.logo_url}
                alt={school.short_name}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'block';
                }}
              />
              <span className="text-blue-600 font-black text-xl hidden">{school.short_name}</span>
            </div>
            <div className="flex-1">
              <h1 style={{ color: 'white' }} className="text-3xl md:text-4xl font-extrabold text-white mb-2">{school.name}</h1>
              <div className="flex flex-wrap gap-4 text-white/80 text-sm font-medium">
                <span className="flex items-center gap-1.5"><MapPin size={16} /> {suburb}, {school.location?.state}</span>
                {qsRank && <span className="flex items-center gap-1.5"><Globe size={16} /> QS #{qsRank} World Ranking</span>}
                <span className="flex items-center gap-1.5"><Star size={16} /> {empRate}% Tỉ lệ có việc làm</span>
              </div>
            </div>
            <button
              onClick={() => toggleSchool(school.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border transition-all flex-shrink-0 ${isComparing
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white/10 text-white border-white/30 hover:bg-white/20'
                }`}
            >
              {isComparing ? <CheckSquare size={16} /> : <Square size={16} />}
              {isComparing ? 'Đang so sánh' : 'Thêm vào so sánh'}
            </button>
          </div>
        </FadeUp>
      </div >

      <FadeUp delay={0.1}>
        <div className="max-w-6xl mx-auto px-4 -mt-16 flex flex-col lg:flex-row gap-8 relative z-20">
          {/* Main Content */}
          <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 md:p-10 space-y-12">
              
              {/* ─── Mục: Tổng quan ─── */}
              <section className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-800">Giới thiệu trường</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Loại trường', value: school.overview?.type },
                    { label: 'Thành lập', value: school.overview?.founded_year },
                    { label: 'Tổng sinh viên', value: school.overview?.total_students?.toLocaleString() },
                    { label: 'SV quốc tế', value: `${school.overview?.international_students_pct}%` },
                    { label: 'Ngôn ngữ học', value: school.overview?.language_of_instruction },
                    { label: 'Lương khởi điểm', value: `$${school.employment?.median_starting_salary_aud?.toLocaleString()} AUD` },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                      <div className="text-xs text-slate-400 uppercase font-semibold mb-1">{label}</div>
                      <div className="font-bold text-slate-800">{value ?? 'N/A'}</div>
                    </div>
                  ))}
                </div>
                {/* Support Services & Employers */}
                <div className="grid md:grid-cols-2 gap-6 mt-4">
                  <div>
                    <h3 className="font-bold text-slate-700 mb-3">Dịch vụ sinh viên</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {[
                        ['Cộng đồng Việt Nam', school.student_support?.has_vietnamese_community],
                        ['Văn phòng quốc tế', school.student_support?.has_international_office],
                        ['Career Center', school.student_support?.has_career_center],
                        ['Ký túc xá', school.student_support?.has_on_campus_housing],
                        ['Tư vấn tâm lý', school.student_support?.counseling_services],
                      ].map(([label, val]) => (
                        <div key={label} className="flex items-center gap-2 text-slate-600">
                          {val ? <CheckCircle2 size={16} className="text-green-500" /> : <XCircle size={16} className="text-slate-300" />}
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>
                  {school.employment?.top_employers?.length > 0 && (
                    <div>
                      <h3 className="font-bold text-slate-700 mb-3">Nhà tuyển dụng hàng đầu</h3>
                      <div className="flex flex-wrap gap-2">
                        {school.employment.top_employers.map(emp => (
                          <span key={emp} className="bg-blue-50 text-blue-600 border border-blue-100 text-sm px-3 py-1 rounded-full">{emp}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* ─── Mục: Chương trình ─── */}
              <section>
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Chương trình Thạc sĩ</h2>
                <div className="space-y-5">
                  {school.programs.length > 0 ? school.programs.map(prog => (
                    <div key={prog.id} className="border border-slate-200 rounded-2xl p-6 hover:shadow-md transition">
                      <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                        <div>
                          <h3 className="font-bold text-lg text-slate-900">{prog.degree_type} of {prog.field}</h3>
                          <p className="text-slate-500 text-sm">{prog.level} · {prog.duration_years} năm</p>
                        </div>
                        <span className="bg-blue-600/10 text-blue-600 text-xs font-bold px-3 py-1 rounded-full">
                          ACS Accredited
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                          <div className="text-xs text-slate-400 uppercase mb-1">Học phí/năm</div>
                          <div className="font-bold text-slate-900">${prog.tuition?.annual_aud?.toLocaleString()} AUD</div>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                          <div className="text-xs text-slate-400 uppercase mb-1">Tổng 2 năm</div>
                          <div className="font-bold text-slate-900">${prog.tuition?.total_aud?.toLocaleString()} AUD</div>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                          <div className="text-xs text-slate-400 uppercase mb-1">Kỳ khai giảng</div>
                          <div className="font-bold text-slate-900">{prog.intakes?.join(', ')}</div>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                          <div className="text-xs text-slate-400 uppercase mb-1">IELTS</div>
                          <div className="font-bold text-slate-900">
                            {school.admission?.english_requirements?.ielts_overall} (min {school.admission?.english_requirements?.ielts_min_band})
                          </div>
                        </div>
                      </div>
                      {prog.specializations?.length > 0 && (
                        <div className="mt-4">
                          <div className="text-xs font-semibold text-slate-400 uppercase mb-2">Hướng chuyên sâu</div>
                          <div className="flex flex-wrap gap-1.5">
                            {prog.specializations.map(s => (
                              <span key={s} className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="mt-4 flex flex-wrap justify-between items-center gap-4 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          {school.employment?.has_internship_program
                            ? <span className="flex items-center gap-1 text-green-600 font-medium"><CheckCircle2 size={15} /> Có Internship</span>
                            : <span className="flex items-center gap-1 text-slate-400"><XCircle size={15} /> Không có Internship</span>}
                          {prog.cricos_code && <span className="text-slate-400 text-xs ml-3 border-l pl-3">CRICOS: {prog.cricos_code}</span>}
                        </div>
                        {prog.program_url && (
                          <a href={prog.program_url} target="_blank" rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 font-medium hover:underline">
                            Xem trên website trường <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  )) : <p className="text-slate-500">Không có thông tin chương trình.</p>}
                </div>
              </section>

              <hr className="border-slate-100" />

              {/* ─── Mục: Học bổng ─── */}
              <section>
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Học bổng dành cho sinh viên Việt Nam</h2>
                {school.scholarships.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-5">
                    {school.scholarships.map(schol => (
                      <div key={schol.id} className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 p-6 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-200/20 rounded-full blur-2xl transform translate-x-10 -translate-y-10" />
                        <div className="flex justify-between items-start gap-2 mb-3 relative z-10">
                          <h3 className="font-bold text-emerald-900 text-base leading-snug pr-4">{schol.name}</h3>
                          <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded-md whitespace-nowrap">
                            {schol.type}
                          </span>
                        </div>
                        <div className="text-3xl font-black text-emerald-600 mb-2 relative z-10">
                          {schol.value?.coverage_pct
                            ? `${schol.value.coverage_pct}% học phí`
                            : schol.value?.amount_aud
                              ? `$${schol.value.amount_aud.toLocaleString()} AUD/năm`
                              : 'Có học bổng'}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-700 uppercase mb-4 relative z-10">
                          <span className="bg-white/50 px-2 py-1 rounded">{schol.value?.is_annual ? 'Hàng năm' : 'Toàn khóa'}</span>
                          <span className="bg-white/50 px-2 py-1 rounded">{schol.value?.is_renewable ? 'Có thể gia hạn' : 'Một lần'}</span>
                          {schol.application?.auto_considered && <span className="bg-amber-100/70 text-amber-800 px-2 py-1 rounded border border-amber-200/50 flex items-center gap-1"><CheckCircle2 size={12}/> Tự động xét</span>}
                        </div>
                        <p className="text-sm text-emerald-800/90 leading-relaxed mb-4 relative z-10">{schol.notes}</p>
                        {schol.application?.application_url && (
                          <a href={schol.application.application_url} target="_blank" rel="noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-emerald-700 font-bold hover:underline relative z-10">
                            Chi tiết học bổng <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : <p className="text-slate-500">Không có thông tin học bổng cho trường này.</p>}
              </section>

              <hr className="border-slate-100" />

              {/* ─── Mục: Chi phí sống ─── */}
              <section>
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Chi phí sinh hoạt tại {school.cost?.name}</h2>
                {school.cost ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 col-span-2 md:col-span-1">
                        <div className="text-xs text-blue-400 uppercase font-semibold mb-1">Ước tính mỗi tuần</div>
                        <div className="text-3xl font-black text-blue-600">${school.cost.total_weekly_estimate?.avg}</div>
                        <div className="text-xs text-blue-500 mt-1 font-medium">
                          Rơi vào khoảng ${school.cost.total_weekly_estimate?.min} – ${school.cost.total_weekly_estimate?.max}
                        </div>
                      </div>
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col justify-center">
                        <div className="text-xs text-slate-400 uppercase font-semibold mb-1">Ước tính mỗi năm</div>
                        <div className="text-2xl font-black text-slate-800">${school.cost.total_annual_estimate?.avg?.toLocaleString()}</div>
                      </div>
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col justify-center">
                        <div className="text-xs text-slate-400 uppercase font-semibold mb-1">Khoảng cách đến trung tâm</div>
                        <div className="text-2xl font-black text-slate-800">{school.cost.transport_to_cbd_min} phút</div>
                      </div>
                    </div>
                    {/* Cost breakdown */}
                    <div className="overflow-hidden rounded-xl border border-slate-200">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50">
                          <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                            <th className="py-3 px-4 font-bold">Khoản chi tiêu</th>
                            <th className="py-3 px-4 text-right font-bold w-24">Tối thiểu</th>
                            <th className="py-3 px-4 text-right font-bold text-blue-600 w-28">Trung bình</th>
                            <th className="py-3 px-4 text-right font-bold w-24">Tối đa</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {[
                            ['Thuê phòng (Share house)', school.cost.costs.rent_shared_room],
                            ['Ăn uống / Đi chợ nấu ăn', { min: school.cost.costs.groceries.min + school.cost.costs.eating_out.min, max: school.cost.costs.groceries.max + school.cost.costs.eating_out.max, avg: school.cost.costs.groceries.avg + school.cost.costs.eating_out.avg }],
                            ['Đi lại (Thẻ Opal)', school.cost.costs.transport_opal],
                            ['Điện nước tiện ích', school.cost.costs.utilities_per_person],
                            ['Internet cố định', school.cost.costs.internet_per_person],
                            ['Cước điện thoại di động', school.cost.costs.phone_plan],
                            ['Giải trí & Sở thích cá nhân', school.cost.costs.entertainment_misc],
                          ].map(([label, cost]) => (
                            <tr key={label} className="hover:bg-blue-50/30 transition-colors">
                              <td className="py-3 px-4 font-medium text-slate-700">{label}</td>
                              <td className="py-3 px-4 text-right text-slate-500">${cost?.min}</td>
                              <td className="py-3 px-4 text-right font-bold text-slate-800 bg-slate-50/50">${cost?.avg}</td>
                              <td className="py-3 px-4 text-right text-slate-500">${cost?.max}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-blue-50 font-bold border-t border-slate-200">
                          <tr>
                            <td className="py-3 px-4 text-blue-900">Tổng cộng (AUD/tuần)</td>
                            <td className="py-3 px-4 text-right text-blue-700">${school.cost.total_weekly_estimate?.min}</td>
                            <td className="py-3 px-4 text-right text-blue-700 text-lg">${school.cost.total_weekly_estimate?.avg}</td>
                            <td className="py-3 px-4 text-right text-blue-700">${school.cost.total_weekly_estimate?.max}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    {school.cost.notes && (
                      <div className="mt-5 bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-amber-800 leading-relaxed overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-4 opacity-10 blur-[1px]">
                          <Info size={40} />
                        </div>
                        <span className="font-bold">Lưu ý quan trọng:</span> {school.cost.notes}
                      </div>
                    )}
                  </>
                ) : <p className="text-slate-500">Chưa có dữ liệu chi phí sống cho trường này.</p>}
              </section>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-72 flex-shrink-0 space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 text-base mb-4">Quan tâm đến trường này?</h3>
              <a
                href={school.website_url} target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-800 text-white py-3 rounded-xl font-semibold transition-colors mb-3 text-sm"
              >
                <ExternalLink size={15} /> Website chính thức
              </a>
              <button
                onClick={() => toggleSchool(school.id)}
                className={`w-full py-3 rounded-xl font-semibold text-sm border transition-colors ${isComparing
                  ? 'bg-blue-50 text-blue-600 border-blue-100'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
              >
                {isComparing ? '✓ Đang so sánh' : '+ Thêm vào so sánh'}
              </button>
            </div>

            {/* Rankings sidebar */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-700 text-sm mb-4">Xếp hạng quốc tế</h3>
              <div className="space-y-3 text-sm">
                {[
                  ['QS World 2025', school.rankings?.qs_world_2025],
                  ['Times Higher 2025', school.rankings?.times_world_2025],
                  ['ARWU 2025', school.rankings?.arwu_world_2025],
                ].map(([label, rank]) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-slate-500">{label}</span>
                    <span className="font-bold text-slate-800">{rank ? `#${rank}` : 'N/A'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </FadeUp>
    </div >
  );
}
