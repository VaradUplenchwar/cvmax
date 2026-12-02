import React from 'react';
import {
  FileSearch,
  HelpCircle,
  History,
  LayoutDashboard,
  Lock,
  Sparkles,
} from 'lucide-react';

export type AppView = 'dashboard' | 'analyze' | 'results' | 'history';

interface AppShellProps {
  currentView: AppView;
  hasActiveResult: boolean;
  savedCount: number;
  onNavigate: (view: AppView) => void;
  onOpenMethodology: () => void;
  onRunSample: () => void;
  children: React.ReactNode;
}

export function AppShell({
  currentView,
  hasActiveResult,
  savedCount,
  onNavigate,
  onOpenMethodology,
  onRunSample,
  children,
}: AppShellProps) {
  const navItems: { id: AppView; label: string; icon: React.ReactNode; disabled?: boolean }[] = [
    {
      id: 'dashboard',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'analyze',
      label: 'Analyze',
      icon: <FileSearch className="h-4 w-4" />,
    },
    {
      id: 'results',
      label: 'Results',
      icon: <Sparkles className="h-4 w-4" />,
      disabled: !hasActiveResult,
    },
    {
      id: 'history',
      label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved',
      icon: <History className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFB] text-gray-900">
      <header className="sticky top-0 z-30 border-b border-gray-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 h-14">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-2.5 text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-md"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-xs font-semibold text-white tracking-tight">
                CV
              </span>
              <span className="flex items-baseline gap-2">
                <span className="text-sm font-semibold tracking-tight text-gray-900">
                  Vitaegrid
                </span>
                <span className="hidden lg:inline text-xs text-gray-400 whitespace-nowrap">
                  Application Analyzer
                </span>
              </span>
            </button>

            <nav aria-label="Primary" className="hidden sm:flex items-center gap-1">
              {navItems.map((item) => {
                const active = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.disabled}
                    onClick={() => onNavigate(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      active
                        ? 'bg-indigo-50 text-indigo-700'
                        : item.disabled
                          ? 'text-gray-300 cursor-not-allowed'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenMethodology}
              aria-label="How scoring works"
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">How scoring works</span>
            </button>
            <button
              type="button"
              onClick={onRunSample}
              className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              Try Demo
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        <nav
          aria-label="Mobile Navigation"
          className="grid sm:hidden grid-cols-4 gap-1 border-t border-gray-100 px-3 py-1.5"
        >
          {navItems.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : item.disabled
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-gray-600'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-7">
        {children}
      </main>

      <footer className="border-t border-gray-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-4 sm:px-6 py-4 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>
              Your resume and analysis are processed locally in your browser. Vitaegrid does not upload
              your resume to a server.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={onOpenMethodology}
              className="text-indigo-600 hover:text-indigo-700 font-medium whitespace-nowrap focus:outline-none focus:underline"
            >
              Methodology &amp; Disclaimers
            </button>
            <span className="whitespace-nowrap">Made by Varad Uplenchwar © 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
