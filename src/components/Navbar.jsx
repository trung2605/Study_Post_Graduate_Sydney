import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, Home, Building2, Scale, Map, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Tổng quan', icon: Home, exact: true },
  { to: '/schools', label: 'Các trường', icon: Building2 },
  { to: '/compare', label: 'So sánh', icon: Scale },
  { to: '/living-costs', label: 'Chi phí sống', icon: Map },
];

const activeClass = 'text-blue-600 bg-blue-50 font-semibold';
const inactiveClass = 'text-slate-600 hover:text-slate-900 hover:bg-slate-100';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Brand */}
          <NavLink to="/" className="flex items-center gap-2 flex-shrink-0">
            <Compass className="h-7 w-7 text-blue-600" />
            <span className="font-black text-xl text-slate-900 tracking-tight">
              Study<span className="text-blue-600">Sydney</span>
            </span>
          </NavLink>

          {/* Desktop Links */}
          <div className="hidden sm:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label, icon: Icon, exact }) => (
              <NavLink
                key={to}
                to={to}
                end={exact}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${isActive ? activeClass : inactiveClass}`
                }
              >
                <Icon size={16} />{label}
              </NavLink>
            ))}
          </div>

          {/* Mobile Toggle */}
          <button className="sm:hidden text-slate-600" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="sm:hidden bg-white border-t border-slate-100 px-4 py-3 space-y-1">
          {NAV_LINKS.map(({ to, label, icon: Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${isActive ? activeClass : 'text-slate-600 hover:bg-slate-50'}`
              }
            >
              <Icon size={16} />{label}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  );
}
