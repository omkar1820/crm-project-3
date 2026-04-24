import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Bars3Icon, BellIcon, UserCircleIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const pageTitles = {
    '/dashboard': 'Dashboard',
    '/customers': 'Customers',
    '/leads': 'Leads',
    '/deals': 'Deals',
    '/reports': 'Reports',
    '/settings': 'Settings',
  };

  const currentPageTitle = pageTitles[location.pathname] || 'Dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="fixed inset-x-0 top-0 z-40 w-full border-b border-slate-200/60 bg-white/95 shadow-sm backdrop-blur-sm">
      <div className="mx-auto flex h-14 sm:h-16 max-w-screen-2xl items-center justify-between gap-2 px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-200"
            aria-label="Open menu"
          >
            <Bars3Icon className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          <div className="flex min-w-0 flex-col justify-center">
            <Link to="/dashboard" className="inline-flex items-center gap-2">
              <span className="text-lg font-bold text-blue-600 sm:text-xl">
                CRM System
              </span>
            </Link>
            <p className="text-sm text-slate-500 mt-0.5">
              {currentPageTitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
          <button
            className="hidden sm:flex p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-200 relative"
            aria-label="Notifications"
          >
            <BellIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
              3
            </span>
          </button>

          <div className="relative z-50 overflow-visible">
            <button
              onClick={() => setIsProfileMenuOpen((open) => !open)}
              className="flex items-center gap-2 rounded-lg p-2 hover:bg-slate-100 transition-colors duration-200 min-w-0"
              aria-expanded={isProfileMenuOpen}
              aria-haspopup="true"
            >
              <UserCircleIcon className="h-6 w-6 sm:h-8 sm:w-8 text-slate-600" />
              <div className="hidden sm:flex min-w-0 flex-col items-start">
                <span className="text-xs text-slate-500 leading-tight">Welcome back</span>
                <span className="text-sm font-medium text-slate-700 truncate max-w-[140px] lg:max-w-[180px]">
                  {user?.firstName} {user?.lastName}
                </span>
              </div>
              <ChevronDownIcon className="h-4 w-4 text-slate-400 flex-shrink-0" />
            </button>

            {isProfileMenuOpen && (
              <>
                <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsProfileMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-48 sm:w-56 z-50 rounded-xl border border-slate-200/60 bg-white py-1 shadow-lg">
                  <div className="sm:hidden px-4 py-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <UserCircleIcon className="h-8 w-8 text-slate-600" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {user?.firstName} {user?.lastName}
                        </p>
                        <p className="text-xs text-slate-500">Account Settings</p>
                      </div>
                    </div>
                  </div>

                  <div className="py-1">
                    <Link
                      to="/profile"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center px-3 sm:px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-200"
                    >
                      <UserCircleIcon className="h-4 w-4 mr-3 text-slate-400" />
                      Profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center px-3 sm:px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-200"
                    >
                      <svg className="h-4 w-4 mr-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Settings
                    </Link>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsProfileMenuOpen(false);
                      }}
                      className="flex items-center w-full px-3 sm:px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors duration-200"
                    >
                      <svg className="h-4 w-4 mr-3 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
