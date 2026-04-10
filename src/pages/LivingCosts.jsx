import React, { useState } from 'react';
import { useUniversityData } from '../hooks/useUniversityData';
import CostChart from '../components/CostChart';
import TuitionTimeline from '../components/TuitionTimeline';
import { Calculator, TrendingUp, MapPin, Info } from 'lucide-react';
import { FadeUp, StaggerContainer, StaggerItem } from '../components/ui/Animations';

export default function LivingCosts() {
  const { livingCosts, livingCostsChart } = useUniversityData();

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4">

        {/* Page Header */}
        <FadeUp>
          <div className="text-center mb-14">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Chi phí sinh hoạt tại Sydney</h1>
            <p className="text-lg text-slate-500 max-w-3xl mx-auto leading-relaxed">
              So sánh chi phí sống theo từng khu vực — từ Wollongong tĩnh lặng đến trung tâm CBD sầm uất. Giúp bạn lên kế hoạch tài chính chính xác trước khi nhập học.
            </p>
          </div>
        </FadeUp>

        {/* Charts Row */}
        <FadeUp delay={0.1}>
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-7 md:p-8 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-1 flex items-center gap-2">
              <Calculator className="text-blue-600" size={22} />
              Chi phí sinh hoạt theo khu vực (AUD/tuần)
            </h2>
            <p className="text-slate-400 text-sm mb-6">Ước tính trung bình khi ở phòng share house</p>
            <CostChart data={livingCostsChart} />
          </div>

          <div className="bg-white p-7 md:p-8 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-1 flex items-center gap-2">
              <TrendingUp className="text-blue-600" size={22} />
              Xu hướng học phí (2022–2026)
            </h2>
            <p className="text-slate-400 text-sm mb-6">Học phí hàng năm của chương trình Thạc sĩ IT/AI</p>
            <TuitionTimeline />
          </div>
        </div>
        </FadeUp>

        {/* Detailed suburb tables */}
        <StaggerContainer className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
          {livingCosts.map(suburb => {
            const totalWeekly = suburb.total_weekly_estimate;
            return (
              <StaggerItem key={suburb.id} className="bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition border border-slate-200 overflow-hidden flex flex-col">
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-white relative">
                  <div className="absolute inset-0 bg-blue-600/30 mix-blend-overlay"></div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin size={16} className="text-blue-300" />
                      <span className="text-sm font-medium text-blue-100">{suburb.distance_to_cbd_km} km to CBD · {suburb.transport_to_cbd_min} phút</span>
                    </div>
                    <h3 className="text-2xl font-black mb-4">{suburb.name}</h3>
                    <div className="mt-2">
                      <div className="text-xs text-blue-200 uppercase font-semibold tracking-wider mb-1">Trung bình mỗi tuần</div>
                      <div className="text-4xl font-black">${totalWeekly?.avg}</div>
                      <div className="text-sm text-blue-200 mt-1">${totalWeekly?.min} – ${totalWeekly?.max}</div>
                    </div>
                  </div>
                </div>
                <div className="p-5 space-y-3 test-sm flex-1">
                  {[
                    ['Thuê phòng', suburb.costs.rent_shared_room?.avg],
                    ['Ăn uống', Math.round((suburb.costs.groceries?.avg || 0) + (suburb.costs.eating_out?.avg || 0))],
                    ['Đi lại', suburb.costs.transport_opal?.avg],
                    ['Tiện ích & Khác', Math.round((suburb.costs.utilities_per_person?.avg || 0) + (suburb.costs.internet_per_person?.avg || 0) + (suburb.costs.entertainment_misc?.avg || 0))],
                  ].map(([lbl, val]) => (
                    <div key={lbl} className="flex justify-between items-center text-slate-600">
                      <span className="text-sm">{lbl}</span>
                      <span className="font-bold text-slate-800">${val}</span>
                    </div>
                  ))}
                  <div className="border-t border-slate-100 pt-3 mt-3 flex justify-between font-black text-slate-800">
                    <span>Ước tính/tuần</span>
                    <span className="text-blue-600 text-lg">${totalWeekly?.avg}</span>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* Notes */}
        <FadeUp delay={0.2} yOffset={20}>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <Info className="text-amber-500 mt-0.5 flex-shrink-0" size={20} />
            <div className="text-sm text-amber-800">
              <p className="font-semibold mb-2">Lưu ý quan trọng về khu vực Wollongong (UOW)</p>
              <p className="leading-relaxed">
                Wollongong là vùng <strong>regional</strong> của Úc. Sinh viên tốt nghiệp tại UOW được xin Visa Subclass 485 lên đến <strong>3 năm</strong> ở lại làm việc (thay vì 2 năm ở Metropolitan Sydney). Chi phí sinh hoạt thấp nhất trong 4 trường, khoảng <strong>$478 AUD/tuần</strong>.
              </p>
            </div>
          </div>
        </div>

        </FadeUp>

      </div>
    </div>
  );
}
