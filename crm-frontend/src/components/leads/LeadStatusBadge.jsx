import React from 'react';
import {
  ClockIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  ChartBarIcon,
  XCircleIcon,
  FireIcon
} from '@heroicons/react/24/outline';

const LeadStatusBadge = ({ status, showIcon = true, showLabel = true, size = 'md' }) => {
  // Define status configurations
  const statusConfig = {
    'NEW': {
      label: 'New',
      color: 'blue',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-800',
      icon: ClockIcon,
      description: 'New lead just added'
    },
    'CONTACTED': {
      label: 'Contacted',
      color: 'yellow',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-800',
      icon: ChatBubbleLeftRightIcon,
      description: 'Initial contact made'
    },
    'QUALIFIED': {
      label: 'Qualified',
      color: 'green',
      bgColor: 'bg-green-100',
      textColor: 'text-green-800',
      icon: CheckCircleIcon,
      description: 'Lead is qualified'
    },
    'PROPOSAL_SENT': {
      label: 'Proposal Sent',
      color: 'purple',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-800',
      icon: EnvelopeIcon,
      description: 'Proposal has been sent'
    },
    'NEGOTIATION': {
      label: 'Negotiation',
      color: 'orange',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-800',
      icon: ChartBarIcon,
      description: 'In negotiation phase'
    },
    'WON': {
      label: 'Won',
      color: 'emerald',
      bgColor: 'bg-emerald-100',
      textColor: 'text-emerald-800',
      icon: FireIcon,
      description: 'Deal won!'
    },
    'LOST': {
      label: 'Lost',
      color: 'red',
      bgColor: 'bg-red-100',
      textColor: 'text-red-800',
      icon: XCircleIcon,
      description: 'Deal lost'
    }
  };

  // Size configurations
  const sizeConfig = {
    sm: {
      padding: 'px-2 py-0.5',
      fontSize: 'text-xs',
      iconSize: 'h-3 w-3',
      spacing: 'mr-1'
    },
    md: {
      padding: 'px-2.5 py-1',
      fontSize: 'text-xs',
      iconSize: 'h-4 w-4',
      spacing: 'mr-1.5'
    },
    lg: {
      padding: 'px-3 py-1.5',
      fontSize: 'text-sm',
      iconSize: 'h-5 w-5',
      spacing: 'mr-2'
    }
  };

  const config = statusConfig[status] || statusConfig['NEW'];
  const Icon = config.icon;
  const sizes = sizeConfig[size] || sizeConfig.md;

  if (!showLabel && !showIcon) return null;

  return (
    <span
      className={`inline-flex items-center ${sizes.padding} rounded-full ${sizes.fontSize} font-medium ${config.bgColor} ${config.textColor}`}
      title={config.description}
    >
      {showIcon && (
        <Icon className={`${sizes.iconSize} ${sizes.spacing}`} />
      )}
      {showLabel && config.label}
    </span>
  );
};

// Alternative: Badge with tooltip
export const LeadStatusBadgeWithTooltip = ({ status, size = 'md' }) => {
  const statusConfig = {
    'NEW': { label: 'New', color: 'blue', description: 'New lead just added to the system' },
    'CONTACTED': { label: 'Contacted', color: 'yellow', description: 'Initial contact has been made' },
    'QUALIFIED': { label: 'Qualified', color: 'green', description: 'Lead has been qualified' },
    'PROPOSAL_SENT': { label: 'Proposal Sent', color: 'purple', description: 'Proposal has been sent to client' },
    'NEGOTIATION': { label: 'Negotiation', color: 'orange', description: 'Currently in negotiation phase' },
    'WON': { label: 'Won', color: 'emerald', description: 'Deal has been won!' },
    'LOST': { label: 'Lost', color: 'red', description: 'Deal has been lost' }
  };

  const config = statusConfig[status] || statusConfig['NEW'];
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm'
  };

  const colorClasses = {
    blue: 'bg-blue-100 text-blue-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    green: 'bg-green-100 text-green-800',
    purple: 'bg-purple-100 text-purple-800',
    orange: 'bg-orange-100 text-orange-800',
    emerald: 'bg-emerald-100 text-emerald-800',
    red: 'bg-red-100 text-red-800'
  };

  return (
    <div className="relative inline-block group">
      <span className={`inline-flex items-center rounded-full font-medium ${sizeClasses[size]} ${colorClasses[config.color]}`}>
        {config.label}
      </span>
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-10">
        {config.description}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
      </div>
    </div>
  );
};

// Badge with count (for analytics)
export const LeadStatusBadgeWithCount = ({ status, count, size = 'md' }) => {
  const statusConfig = {
    'NEW': { label: 'New', color: 'blue' },
    'CONTACTED': { label: 'Contacted', color: 'yellow' },
    'QUALIFIED': { label: 'Qualified', color: 'green' },
    'PROPOSAL_SENT': { label: 'Proposal Sent', color: 'purple' },
    'NEGOTIATION': { label: 'Negotiation', color: 'orange' },
    'WON': { label: 'Won', color: 'emerald' },
    'LOST': { label: 'Lost', color: 'red' }
  };

  const config = statusConfig[status] || statusConfig['NEW'];
  
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    green: 'bg-green-100 text-green-800',
    purple: 'bg-purple-100 text-purple-800',
    orange: 'bg-orange-100 text-orange-800',
    emerald: 'bg-emerald-100 text-emerald-800',
    red: 'bg-red-100 text-red-800'
  };

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <div className="flex items-center space-x-2">
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClasses[config.color]}`}>
        {config.label}
      </span>
      <span className={`font-semibold ${sizeClasses[size]} text-gray-700`}>
        {count}
      </span>
    </div>
  );
};

// Selectable badge (for filters)
export const SelectableLeadStatusBadge = ({ status, isSelected, onClick, size = 'md' }) => {
  const statusConfig = {
    'NEW': { label: 'New', color: 'blue' },
    'CONTACTED': { label: 'Contacted', color: 'yellow' },
    'QUALIFIED': { label: 'Qualified', color: 'green' },
    'PROPOSAL_SENT': { label: 'Proposal Sent', color: 'purple' },
    'NEGOTIATION': { label: 'Negotiation', color: 'orange' },
    'WON': { label: 'Won', color: 'emerald' },
    'LOST': { label: 'Lost', color: 'red' }
  };

  const config = statusConfig[status] || statusConfig['NEW'];
  
  const baseClasses = {
    blue: 'border-blue-300 hover:bg-blue-50',
    yellow: 'border-yellow-300 hover:bg-yellow-50',
    green: 'border-green-300 hover:bg-green-50',
    purple: 'border-purple-300 hover:bg-purple-50',
    orange: 'border-orange-300 hover:bg-orange-50',
    emerald: 'border-emerald-300 hover:bg-emerald-50',
    red: 'border-red-300 hover:bg-red-50'
  };

  const selectedClasses = {
    blue: 'bg-blue-600 text-white border-blue-600',
    yellow: 'bg-yellow-600 text-white border-yellow-600',
    green: 'bg-green-600 text-white border-green-600',
    purple: 'bg-purple-600 text-white border-purple-600',
    orange: 'bg-orange-600 text-white border-orange-600',
    emerald: 'bg-emerald-600 text-white border-emerald-600',
    red: 'bg-red-600 text-white border-red-600'
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <button
      onClick={() => onClick(status)}
      className={`rounded-full font-medium transition-all duration-200 ${sizeClasses[size]} border ${
        isSelected 
          ? selectedClasses[config.color]
          : `${baseClasses[config.color]} bg-white text-gray-700`
      }`}
    >
      {config.label}
    </button>
  );
};

// Animated badge (for status changes)
export const AnimatedLeadStatusBadge = ({ status, previousStatus, size = 'md' }) => {
  const [animate, setAnimate] = React.useState(false);
  
  React.useEffect(() => {
    if (previousStatus && previousStatus !== status) {
      setAnimate(true);
      const timer = setTimeout(() => setAnimate(false), 500);
      return () => clearTimeout(timer);
    }
  }, [status, previousStatus]);

  return (
    <div className={animate ? 'animate-pulse' : ''}>
      <LeadStatusBadge status={status} size={size} />
    </div>
  );
};

export default LeadStatusBadge;