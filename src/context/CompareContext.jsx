import React, { createContext, useState, useContext } from 'react';

const CompareContext = createContext();

export const CompareProvider = ({ children }) => {
  const [selectedSchools, setSelectedSchools] = useState([]);

  const toggleSchool = (schoolId) => {
    setSelectedSchools(prev => {
      if (prev.includes(schoolId)) {
        return prev.filter(id => id !== schoolId);
      }
      if (prev.length >= 4) {
        alert("You can compare up to 4 schools at once.");
        return prev;
      }
      return [...prev, schoolId];
    });
  };

  const removeSchool = (schoolId) => {
    setSelectedSchools(prev => prev.filter(id => id !== schoolId));
  };

  const clearComparison = () => {
    setSelectedSchools([]);
  };

  return (
    <CompareContext.Provider value={{ selectedSchools, toggleSchool, removeSchool, clearComparison }}>
      {children}
    </CompareContext.Provider>
  );
};

export const useCompareContext = () => useContext(CompareContext);
