
import React from 'react';

interface CardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, children, className = '' }) => {
  return (
    <div className={`bg-base-100 rounded-xl shadow-md ${className}`}>
      <div className="p-4 border-b border-base-300">
        <h2 className="text-lg font-bold text-base-content">{title}</h2>
      </div>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};

export default Card;