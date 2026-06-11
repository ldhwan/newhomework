import React from 'react';

const StatCard = ({ title, value, icon, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-100 border-blue-300 text-blue-800',
    red: 'bg-red-100 border-red-300 text-red-800',
    yellow: 'bg-yellow-100 border-yellow-300 text-yellow-800',
    green: 'bg-green-100 border-green-300 text-green-800',
    purple: 'bg-purple-100 border-purple-300 text-purple-800'
  };

  const iconBgColor = {
    blue: 'bg-blue-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500'
  };

  return (
    <div className={`${colorClasses[color]} border-l-4 rounded-lg p-6 shadow-md`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: '12px', fontWeight: '600', marginBottom: '8px', opacity: 0.7 }}>
            {title}
          </p>
          <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0 }}>
            {value}
          </p>
        </div>
        {icon && (
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              color: 'white',
              backgroundColor: iconBgColor[color]
            }}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
