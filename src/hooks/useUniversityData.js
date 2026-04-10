import { useState, useEffect, useMemo } from 'react';
import schools from '../data/schools.json';
import programs from '../data/programs.json';
import scholarships from '../data/scholarships.json';
import livingCosts from '../data/living_costs.json';

export const useUniversityData = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(false);
  }, []);

  // Build a flat chart-friendly version of living costs
  const livingCostsChart = useMemo(() => {
    return livingCosts.map(c => ({
      suburb: c.name,
      rent: c.costs.rent_shared_room.avg,
      food: Math.round((c.costs.groceries.avg + c.costs.eating_out.avg)),
      transport: c.costs.transport_opal.avg,
      misc: Math.round((c.costs.utilities_per_person.avg + c.costs.internet_per_person.avg + c.costs.entertainment_misc.avg)),
    }));
  }, []);

  // Build tuition trend data from programs (one line per school short_name)
  const tuitionTrend = useMemo(() => {
    const years = [2022, 2023, 2024, 2025, 2026];
    return years.map(year => {
      const row = { year: String(year) };
      programs.forEach(prog => {
        const school = schools.find(s => s.id === prog.school_id);
        if (!school) return;
        const trend = prog.tuition_trend?.find(t => t.year === year);
        if (trend) row[school.short_name] = trend.annual_aud;
      });
      return row;
    });
  }, []);

  const getSchoolBySlug = (slug) => {
    const school = schools.find(s => s.slug === slug);
    if (!school) return null;

    const schoolPrograms = programs.filter(p => p.school_id === school.id);
    const schoolScholarships = scholarships.filter(s => s.school_id === school.id);
    const cost = livingCosts.find(c => c.nearby_schools?.includes(school.id));

    return { ...school, programs: schoolPrograms, scholarships: schoolScholarships, cost };
  };

  const getSchoolById = (id) => {
    const school = schools.find(s => s.id === id);
    if (!school) return null;
    const schoolPrograms = programs.filter(p => p.school_id === school.id);
    const schoolScholarships = scholarships.filter(s => s.school_id === school.id);
    const cost = livingCosts.find(c => c.nearby_schools?.includes(school.id));
    return { ...school, programs: schoolPrograms, scholarships: schoolScholarships, cost };
  };

  return {
    schools,
    programs,
    scholarships,
    livingCosts,
    livingCostsChart,
    tuitionTrend,
    isLoading,
    getSchoolBySlug,
    getSchoolById,
  };
};
