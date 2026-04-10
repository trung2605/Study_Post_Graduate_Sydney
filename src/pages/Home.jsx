import React from 'react';
import { Link } from 'react-router-dom';
import { useUniversityData } from '../hooks/useUniversityData';
import SchoolCard from '../components/SchoolCard';
import { Globe2, GraduationCap, TrendingUp, Award } from 'lucide-react';
import { FadeUp, StaggerContainer, StaggerItem } from '../components/ui/Animations';

const STATS = [
  { icon: Globe2, value: '4', label: 'Trường IT hàng đầu', color: 'text-blue-600' },
  { icon: GraduationCap, value: '50%', label: 'Học bổng tối đa', color: 'text-emerald-600' },
  { icon: TrendingUp, value: '89%', label: 'Tỉ lệ có việc làm', color: 'text-amber-600' },
  { icon: Award, value: '#90', label: 'Xếp hạng QS cao nhất', color: 'text-purple-600' },
];

export default function Home() {
  const { schools } = useUniversityData();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-indigo-950 to-blue-900 text-white min-h-[85vh] flex flex-col justify-center px-4 py-20 pb-40">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />

        <FadeUp yOffset={40} className="relative max-w-5xl mx-auto text-center z-10 w-full mt-10">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur-md shadow-lg text-white/90 text-sm px-5 py-2 rounded-full mb-8 font-medium">
            <span className="mr-1">🇦🇺</span> Cập nhật biểu phí & học bổng 2026
          </div>
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight mb-6 leading-[1.1]">
            Chọn trường IT<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-indigo-300 to-cyan-300">
              tốt nhất ở Sydney
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-blue-100/80 max-w-3xl mx-auto mb-10 leading-relaxed font-light">
            So sánh học phí, học bổng, xếp hạng và chi phí sinh hoạt của 4 trường đại học IT hàng đầu tại Sydney. Dành riêng cho du học sinh Việt Nam.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/schools"
              className="bg-white text-blue-700 px-9 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:bg-blue-50 hover:scale-105 transition-all duration-300"
            >
              Xem các trường
            </Link>
            <Link
              to="/compare"
              className="bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md text-white px-9 py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-lg"
            >
              So sánh tổng quan
            </Link>
          </div>
        </FadeUp>
      </section>

      {/* Stats Cards — floating over hero */}
      <section className="max-w-5xl mx-auto px-4 -mt-24 relative z-20 mb-24">
        <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {STATS.map(({ icon: Icon, value, label, color }) => (
            <StaggerItem key={label} yOffset={30}>
              <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] p-8 text-center shadow-2xl shadow-indigo-900/5 border border-white/50 hover:-translate-y-2 transition duration-500 group">
                <div className={`mx-auto h-14 w-14 mb-4 rounded-2xl flex items-center justify-center bg-slate-50 transition-colors group-hover:bg-blue-50 ${color}`}>
                  <Icon size={28} />
                </div>
                <div className="text-4xl font-black text-slate-800 tracking-tight">{value}</div>
                <div className="text-slate-500 font-medium mt-2 text-sm">{label}</div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Featured Schools */}
      <section className="max-w-5xl mx-auto px-4 mb-32">
        <FadeUp>
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">4 Trường nổi bật</h2>
              <p className="text-slate-500 text-lg">Các chương trình CNTT & AI tại Sydney được ĐH sinh Việt Nam quan tâm nhất.</p>
            </div>
            <Link to="/schools" className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-5 py-2.5 rounded-full font-bold transition md:block hidden text-sm">
              Xem tất cả →
            </Link>
          </div>
        </FadeUp>
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {schools.map(school => (
            <StaggerItem key={school.id}>
              <SchoolCard school={school} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Why Sydney banner */}
      <FadeUp yOffset={20}>
        <section className="bg-gradient-to-br from-blue-700 via-indigo-700 to-indigo-900 text-white py-24 px-4 m-4 md:m-8 rounded-[3rem] shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
          <div className="max-w-5xl mx-auto text-center relative z-10">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">Tại sao chọn Sydney?</h2>
            <p className="text-blue-100 mb-14 text-xl max-w-3xl mx-auto font-light leading-relaxed">
              Sydney là trung tâm công nghệ hàng đầu của Nam Bán Cầu, nơi đặt trụ sở của Atlassian, Canva và là cánh cổng tới cơ hội nghề nghiệp rộng mở.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              {[
                { emoji: '🏙️', title: 'Tech Central', desc: 'Khu công nghệ tỷ đô ngay CBD, quy tụ các tập đoàn và startups hàng đầu.' },
                { emoji: '🎓', title: 'Visa 485', desc: 'Sinh viên tốt nghiệp Thạc sĩ có thể ở lại làm việc đến 3 năm.' },
                { emoji: '🇻🇳', title: 'Cộng đồng mạnh', desc: 'Hàng trăm nghìn người Việt sinh sống, học tập và làm việc tại Úc.' },
              ].map(({ emoji, title, desc }) => (
                <div key={title} className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] p-8 hover:bg-white/15 transition duration-300 shadow-xl">
                  <div className="text-4xl mb-4 bg-white/10 w-16 h-16 flex items-center justify-center rounded-2xl">{emoji}</div>
                  <h3 className="font-bold text-xl mb-3">{title}</h3>
                  <p className="text-blue-100 text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </FadeUp>
    </div>
  );
}
