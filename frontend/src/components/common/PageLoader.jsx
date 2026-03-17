import React from 'react';
import LoadingSpinner from './LoadingSpinner';

const PageLoader = () => {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner size="lg" color="border-primary" />
        <p className="text-primary font-medium tracking-wide animate-pulse">Loading ParkEase...</p>
      </div>
    </div>
  );
};

export default PageLoader;
