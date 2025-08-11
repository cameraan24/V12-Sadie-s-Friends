import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  totalStars?: number;
  className?: string;
}

const StarRating: React.FC<StarRatingProps> = ({ rating, totalStars = 5, className = '' }) => {
  return (
    <div className={`flex items-center gap-px ${className}`}>
      {[...Array(totalStars)].map((_, index) => {
        const starValue = index + 1;
        const isFilled = starValue <= rating;
        return (
          <Star
            key={index}
            size={20} // Adjusted size to match testimonials (w-5 h-5)
            className={`${isFilled ? 'text-yellow-500 fill-current' : 'text-gray-300'} drop-shadow-sm stroke-gray-900 stroke-2`}
          />
        );
      })}
    </div>
  );
};

export default StarRating;
