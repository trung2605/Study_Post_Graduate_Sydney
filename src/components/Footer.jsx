import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h2 className="font-bold text-2xl mb-4 text-white">Study<span className="text-blue-600">Sydney</span></h2>
          <p className="text-slate-400 text-sm">
            Empowering Vietnamese students to find their perfect IT major in the heart of Australia's tech capital.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-lg mb-4 text-white">Quick Links</h3>
          <ul className="space-y-2 text-slate-400 text-sm border-l-2 border-slate-800 pl-4">
            <li><a href="/schools" className="hover:text-white transition-colors">IT Schools Directory</a></li>
            <li><a href="/compare" className="hover:text-white transition-colors">Compare Universities</a></li>
            <li><a href="/living-costs" className="hover:text-white transition-colors">Living Costs Calculator</a></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-lg mb-4 text-white">Legal</h3>
          <p className="text-slate-400 text-sm">
            Data provided is for simulation and demonstration purposes. Please consult official university pages for current fees and intakes.
          </p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
        &copy; {new Date().getFullYear()} StudySydney Platform. All Rights Reserved.
      </div>
    </footer>
  );
}
