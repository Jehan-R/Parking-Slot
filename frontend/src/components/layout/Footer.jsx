import React from 'react';
import { FiHeart } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
             <div className="w-6 h-6 bg-accent rounded text-white flex items-center justify-center font-bold font-heading text-xs">P</div>
             <span className="text-gray-900 font-semibold tracking-tight">ParkEase</span>
             <span className="text-gray-500 text-sm ml-2">© 2025</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
