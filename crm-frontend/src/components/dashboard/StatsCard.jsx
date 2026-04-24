import React from 'react';
import { 
  ArrowUpIcon, 
  ArrowDownIcon
} from '@heroicons/react/24/outline';

const StatsCard = ({ 
  title, 
  value, 
  icon, 
  color = 'blue',
  subtitle,
  trend,
  trendValue,
  loading = false,
  onClick,
  className = ''
}) => {
  
  // Color configurations
  const colorConfig = {
    blue: {
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      textColor: 'text-blue-900',
      borderColor: 'border-blue-200',
      trendUp: 'text-green-600 bg-green-100',
      trendDown: 'text-red-600 bg-red-100'
    },
    green: {
      bg: 'bg-green-50',
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      textColor: 'text-green-900',
      borderColor: 'border-green-200',
      trendUp: 'text-green-600 bg-green-100',
      trendDown: 'text-red-600 bg-red-100'
    },
    purple: {
      bg: 'bg-purple-50',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      textColor: 'text-purple-900',
      borderColor: 'border-purple-200',
      trendUp: 'text-green-600 bg-green-100',
      trendDown: 'text-red-600 bg-red-100'
    },
    yellow: {
      bg: 'bg-yellow-50',
      iconBg: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      textColor: 'text-yellow-900',
      borderColor: 'border-yellow-200',
      trendUp: 'text-green-600 bg-green-100',
      trendDown: 'text-red-600 bg-red-100'
    },
    red: {
      bg: 'bg-red-50',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      textColor: 'text-red-900',
      borderColor: 'border-red-200',
      trendUp: 'text-green-600 bg-green-100',
      trendDown: 'text-red-600 bg-red-100'
    },
    indigo: {
      bg: 'bg-indigo-50',
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      textColor: 'text-indigo-900',
      borderColor: 'border-indigo-200',
      trendUp: 'text-green-600 bg-green-100',
      trendDown: 'text-red-600 bg-red-100'
    }
  };

  const colors = colorConfig[color] || colorConfig.blue;

  // Format value based on type
  const formatValue = () => {
    if (loading) return '---';
    if (typeof value === 'number') {
      if (value >= 1000000) {
        return `$${(value / 1000000).toFixed(1)}M`;
      } else if (value >= 1000) {
        return `$${(value / 1000).toFixed(1)}K`;
      }
      return value.toLocaleString();
    }
    return value;
  };

  // Render trend indicator
  const renderTrend = () => {
    if (!trend) return null;
    
    const isPositive = trend === 'up';
    const TrendIcon = isPositive ? ArrowUpIcon : ArrowDownIcon;
    const trendColor = isPositive ? 'text-green-600' : 'text-red-600';
    const trendBg = isPositive ? 'bg-green-100' : 'bg-red-100';
    
    return (
      <div className={`inline-flex items-center px-2 py-1 rounded-full ${trendBg} ${trendColor} text-xs font-medium mt-2`}>
        <TrendIcon className="h-3 w-3 mr-1" />
        {trendValue || (isPositive ? '+12%' : '-5%')}
      </div>
    );
  };

  // Skeleton loader
  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 animate-pulse ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-32"></div>
          </div>
          <div className="h-12 w-12 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-lg shadow-md p-6 
        transition-all duration-200 
        ${onClick ? 'cursor-pointer hover:shadow-lg transform hover:-translate-y-1' : ''}
        ${className}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          {/* Title */}
          <p className="text-sm font-medium text-gray-500 truncate">
            {title}
          </p>
          
          {/* Value */}
          <p className={`mt-2 text-2xl font-semibold ${colors.textColor}`}>
            {formatValue()}
          </p>
          
          {/* Subtitle */}
          {subtitle && (
            <p className="mt-1 text-xs text-gray-500">
              {subtitle}
            </p>
          )}
          
          {/* Trend */}
          {renderTrend()}
        </div>
        
        {/* Icon */}
        <div className={`${colors.iconBg} rounded-lg p-3`}>
          <div className={`h-6 w-6 ${colors.iconColor}`}>
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
};

// Alternative: Compact StatsCard (smaller version)
export const CompactStatsCard = ({ title, value, icon, color = 'blue', onClick }) => {
  const colorConfig = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    red: 'bg-red-50 text-red-600',
    indigo: 'bg-indigo-50 text-indigo-600'
  };

  return (
    <div
      onClick={onClick}
      className={`
        flex items-center justify-between p-4 bg-white rounded-lg shadow-sm
        transition-all duration-200
        ${onClick ? 'cursor-pointer hover:shadow-md' : ''}
      `}
    >
      <div>
        <p className="text-xs font-medium text-gray-500">{title}</p>
        <p className="text-xl font-semibold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`${colorConfig[color]} rounded-lg p-2`}>
        <div className="h-5 w-5">{icon}</div>
      </div>
    </div>
  );
};

// Alternative: StatsCard with Border
export const BorderedStatsCard = ({ title, value, icon, color = 'blue', trend, trendValue }) => {
  const colorConfig = {
    blue: 'border-blue-500',
    green: 'border-green-500',
    purple: 'border-purple-500',
    yellow: 'border-yellow-500',
    red: 'border-red-500',
    indigo: 'border-indigo-500'
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border-l-4 ${colorConfig[color]} p-6`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
          {trend && (
            <div className="mt-2 flex items-center">
              {trend === 'up' ? (
                <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
              ) : (
                <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span className={`text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trendValue}
              </span>
            </div>
          )}
        </div>
        <div className="text-gray-400">
          <div className="h-8 w-8">{icon}</div>
        </div>
      </div>
    </div>
  );
};

// Alternative: StatsCard with Progress Bar
export const StatsCardWithProgress = ({ title, value, target, icon, color = 'blue', unit = '' }) => {
  const percentage = target ? (value / target) * 100 : 0;
  
  const colorConfig = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    purple: 'bg-purple-600',
    yellow: 'bg-yellow-600',
    red: 'bg-red-600',
    indigo: 'bg-indigo-600'
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-semibold text-gray-900">
            {value}{unit}
          </p>
        </div>
        <div className="text-gray-400">
          <div className="h-8 w-8">{icon}</div>
        </div>
      </div>
      
      {target && (
        <>
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress to target</span>
            <span>{Math.round(percentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`${colorConfig[color]} rounded-full h-2 transition-all duration-500`}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            ></div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Target: {target}{unit}
          </p>
        </>
      )}
    </div>
  );
};

// Alternative: StatsCard with Icon Background
export const IconBgStatsCard = ({ title, value, icon, color = 'blue', subtitle }) => {
  const colorConfig = {
    blue: 'bg-gradient-to-br from-blue-500 to-blue-600',
    green: 'bg-gradient-to-br from-green-500 to-green-600',
    purple: 'bg-gradient-to-br from-purple-500 to-purple-600',
    yellow: 'bg-gradient-to-br from-yellow-500 to-yellow-600',
    red: 'bg-gradient-to-br from-red-500 to-red-600',
    indigo: 'bg-gradient-to-br from-indigo-500 to-indigo-600'
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="flex">
        <div className={`${colorConfig[color]} p-6 flex items-center justify-center min-w-[100px]`}>
          <div className="h-10 w-10 text-white">
            {icon}
          </div>
        </div>
        <div className="flex-1 p-6">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;