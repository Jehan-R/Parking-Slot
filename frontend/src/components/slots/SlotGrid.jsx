import React from 'react';
import SlotCard from './SlotCard';
import EmptyState from '../common/EmptyState';
import { FiInbox } from 'react-icons/fi';

const SlotGrid = ({ slots, onBookClick }) => {
  if (!slots || slots.length === 0) {
    return (
      <EmptyState 
        icon={<FiInbox className="w-8 h-8" />}
        title="No slots found"
        message="We couldn't find any parking slots matching your criteria. Try adjusting your filters."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {slots.map(slot => (
        <SlotCard key={slot.id} slot={slot} onBookClick={onBookClick} />
      ))}
    </div>
  );
};

export default SlotGrid;
