import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Upload,
  PlayCircle,
  History,
  BarChart3,
  X,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const navItems = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Start Interview', to: '/interview/new', icon: PlayCircle, highlight: true },
    { name: 'My Resumes', to: '/resumes', icon: FileText },
    { name: 'Upload Resume', to: '/resumes/upload', icon: Upload },
    { name: 'Interview History', to: '/interviews', icon: History },
    { name: 'Analytics & Insights', to: '/analytics', icon: BarChart3 },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B0F19] border-r border-slate-800/80 w-64 p-4">
      {/* Mobile close button */}
      <div className="flex items-center justify-between lg:hidden mb-4 pb-2 border-b border-slate-800">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Navigation</span>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav items */}
      <div className="space-y-1.5 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? item.highlight
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25'
                      : 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : item.highlight
                    ? 'text-indigo-300 hover:bg-indigo-500/10 hover:text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.name}</span>
              {item.highlight && (
                <span className="ml-auto flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Security & System Info Box */}
      <div className="mt-auto pt-4 border-t border-slate-800/80">
        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
          <div className="flex items-center space-x-2 text-emerald-400 font-medium mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AI Verified & Encrypted</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Resume data is private to your account and evaluated using Gemini AI.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop static sidebar */}
      <aside className="hidden lg:block h-[calc(100vh-4rem)] sticky top-16 flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#0B0F19] z-10 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
