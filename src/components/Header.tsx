import React from 'react';
import {
  Calendar,
  ChevronRight,
  ChevronLeft,
  Clock,
  Printer,
  Plus,
  Settings,
  Sparkles,
  LayoutDashboard,
  CalendarDays,
  Grid2X2,
  Flame,
  BarChart3
} from 'lucide-react';
import { ViewMode, PlannerSettings } from '../types';
import { getFormattedDateInfo, shiftDate, formatISODate } from '../utils/persianDate';

interface HeaderProps {
  currentDateStr: string;
  onDateChange: (dateStr: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenQuickAdd: () => void;
  onOpenFocusTimer: () => void;
  onOpenSettings: () => void;
  onPrint: () => void;
  settings: PlannerSettings;
  activePomodoroTaskTitle?: string;
  isPomodoroRunning?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentDateStr,
  onDateChange,
  viewMode,
  onViewModeChange,
  onOpenQuickAdd,
  onOpenFocusTimer,
  onOpenSettings,
  onPrint,
  settings,
  activePomodoroTaskTitle,
  isPomodoroRunning,
}) => {
  const dateInfo = getFormattedDateInfo(currentDateStr, settings.showPersianNumbers);
  const todayStr = formatISODate(new Date());

  const navItems: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    { id: 'day-planner', label: 'داشبورد روزانه', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'time-schedule', label: 'جدول زمانی', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'eisenhower', label: 'ماتریس آیزنهاور', icon: <Grid2X2 className="w-4 h-4" /> },
    { id: 'habits-focus', label: 'عادت‌ها و تمرکز', icon: <Flame className="w-4 h-4" /> },
    { id: 'analytics', label: 'آمار و گزارش', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <header className="no-print bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 shadow-xs">
      {/* Top Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20 text-white">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">
                برنامه‌ریز روزانه
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
                دسکتاپ
              </span>
            </div>
            <p className="text-xs text-gray-500 font-medium">
              مدیریت زمان، اولویت‌ها و اهداف روزانه
            </p>
          </div>
        </div>

        {/* Date Navigation Hub */}
        <div className="flex items-center bg-gray-50 rounded-xl p-1.5 border border-gray-200 shadow-inner">
          <button
            id="prev-day-btn"
            onClick={() => onDateChange(shiftDate(currentDateStr, -1))}
            className="p-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-200/70 transition cursor-pointer"
            title="روز قبل (دیروز)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 px-3">
            <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
            <div className="text-center">
              <div className="flex items-center gap-2 justify-center">
                <span className="text-sm font-bold text-gray-900 whitespace-nowrap">
                  {dateInfo.persianFormatted}
                </span>
                {dateInfo.relativeLabel && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-600 text-white shadow-xs">
                    {dateInfo.relativeLabel}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-gray-500 font-sans tracking-wide">
                {dateInfo.englishFormatted}
              </div>
            </div>
          </div>

          <button
            id="next-day-btn"
            onClick={() => onDateChange(shiftDate(currentDateStr, 1))}
            className="p-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-200/70 transition cursor-pointer"
            title="روز بعد (فردا)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {!dateInfo.isToday && (
            <button
              id="today-shortcut-btn"
              onClick={() => onDateChange(todayStr)}
              className="mr-2 text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 transition cursor-pointer"
            >
              برو به امروز
            </button>
          )}
        </div>

        {/* Global Action Tools */}
        <div className="flex items-center gap-2">
          {/* Quick Add Button */}
          <button
            id="quick-add-btn"
            onClick={onOpenQuickAdd}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-500/20 transition active:scale-95 cursor-pointer"
            title="افزودن سریع (Ctrl+K)"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت سریع</span>
            <kbd className="hidden sm:inline-block text-[10px] bg-blue-700/60 px-1.5 py-0.5 rounded border border-blue-400/30 font-sans text-blue-100">
              ⌘K
            </kbd>
          </button>

          {/* Pomodoro Focus Status Button */}
          <button
            id="open-pomodoro-btn"
            onClick={onOpenFocusTimer}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer shadow-2xs ${
              isPomodoroRunning
                ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'
            }`}
            title="تایمر تمرکز پومودورو"
          >
            <Clock className="w-4 h-4 text-rose-500" />
            <span className="hidden md:inline">
              {isPomodoroRunning ? (activePomodoroTaskTitle ? `در حال تمرکز: ${activePomodoroTaskTitle.slice(0, 15)}...` : 'تایمر فعال') : 'تایمر تمرکز'}
            </span>
          </button>

          {/* Print Sheet */}
          <button
            id="print-sheet-btn"
            onClick={onPrint}
            className="p-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 hover:text-gray-900 transition shadow-2xs cursor-pointer"
            title="چاپ شیت برنامه‌ریزی روزانه (PDF)"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Settings & Backup */}
          <button
            id="open-settings-btn"
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 hover:text-gray-900 transition shadow-2xs cursor-pointer"
            title="تنظیمات و پشتیبان‌گیری"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub-Navbar / View Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1.5 overflow-x-auto py-2 border-t border-gray-100 no-scrollbar bg-gray-50/50">
        {navItems.map((tab) => {
          const isActive = viewMode === tab.id;
          return (
            <button
              key={tab.id}
              id={`view-tab-${tab.id}`}
              onClick={() => onViewModeChange(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200/80 font-bold shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 border border-transparent font-medium'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
