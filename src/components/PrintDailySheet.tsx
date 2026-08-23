import React from 'react';
import { Task, TimeBlock, Habit, DailyLog, PlannerSettings } from '../types';
import { getFormattedDateInfo, toPersianDigits } from '../utils/persianDate';

interface PrintDailySheetProps {
  currentDateStr: string;
  tasks: Task[];
  timeBlocks: TimeBlock[];
  habits: Habit[];
  log?: DailyLog;
  settings: PlannerSettings;
}

export const PrintDailySheet: React.FC<PrintDailySheetProps> = ({
  currentDateStr,
  tasks,
  timeBlocks,
  habits,
  log,
  settings,
}) => {
  const dateInfo = getFormattedDateInfo(currentDateStr, false);
  const dayTasks = tasks.filter((t) => t.date === currentDateStr);
  const dayBlocks = timeBlocks.filter((b) => b.date === currentDateStr);
  const hours = Array.from({ length: 15 }, (_, i) => i + 7); // 7:00 to 21:00

  return (
    <div className="hidden print:block p-8 bg-white text-slate-900 font-['Vazirmatn',sans-serif] print-page">
      {/* Print Sheet Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            برنامه و شیت کاری روزانه
          </h1>
          <p className="text-sm text-slate-600 font-semibold mt-1">
            {dateInfo.persianFormatted} | {dateInfo.englishFormatted}
          </p>
        </div>
        <div className="text-left text-xs font-mono text-slate-500">
          <div>امتیاز انرژی: [ &nbsp; &nbsp; / ۵ ]</div>
          <div>وضعیت آب: [ &nbsp; &nbsp; / ۸ ]</div>
        </div>
      </div>

      {/* Top 3 Priorities Box */}
      <div className="border-2 border-slate-900 p-4 rounded-lg mb-6 bg-slate-50">
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-2">
          ★ ۳ اولویت اصلی و حیاتی روز
        </h2>
        <div className="space-y-2">
          {[0, 1, 2].map((idx) => {
            const pText = log?.topPriorities?.[idx] || '';
            return (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-slate-900 rounded flex items-center justify-center font-bold text-xs">
                  {idx + 1}
                </div>
                <div className="flex-1 border-b border-slate-300 pb-1 text-sm font-semibold">
                  {pText}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2-Column Main Layout: Timeline on Left, Tasks on Right */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Column 1: Time Schedule */}
        <div className="border border-slate-400 p-3 rounded">
          <h3 className="text-xs font-bold text-slate-900 border-b border-slate-300 pb-1.5 mb-2">
            جدول زمان‌بندی ساعتی
          </h3>
          <div className="space-y-1.5">
            {hours.map((h) => {
              const hStr = `${String(h).padStart(2, '0')}:00`;
              const block = dayBlocks.find((b) => b.startTime <= hStr && b.endTime > hStr);
              return (
                <div key={h} className="flex items-center gap-2 text-xs border-b border-slate-200 py-1">
                  <span className="font-mono font-bold w-12 text-slate-600">{hStr}</span>
                  <span className="flex-1 font-semibold text-slate-800 truncate">
                    {block ? block.title : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 2: To-Do Checklist & Habits */}
        <div className="space-y-4">
          <div className="border border-slate-400 p-3 rounded">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-300 pb-1.5 mb-2">
              فهرست وظایف و کارهای روز
            </h3>
            <div className="space-y-2">
              {dayTasks.slice(0, 10).map((t, i) => (
                <div key={i} className="flex items-center gap-2 text-xs border-b border-slate-200 pb-1">
                  <div className="w-3.5 h-3.5 border border-slate-700 rounded-sm" />
                  <span className="flex-1 font-medium truncate">{t.title}</span>
                  {t.time && <span className="font-mono text-[10px] text-slate-500">{t.time}</span>}
                </div>
              ))}
              {Array.from({ length: Math.max(0, 8 - dayTasks.length) }).map((_, i) => (
                <div key={i} className="flex items-center gap-2 text-xs border-b border-slate-200 pb-1">
                  <div className="w-3.5 h-3.5 border border-slate-400 rounded-sm" />
                  <span className="flex-1 text-slate-300">........................................</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-slate-400 p-3 rounded">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-300 pb-1.5 mb-2">
              عادت‌ها و روتین‌ها
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {habits.map((h, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <div className="w-3.5 h-3.5 border border-slate-700 rounded-sm" />
                  <span className="truncate">{h.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Notes & Gratitude Footer */}
      <div className="border-t-2 border-slate-900 pt-3 grid grid-cols-2 gap-4 text-xs">
        <div>
          <span className="font-bold block mb-1">شکرگزاری و نکات مثبت روز:</span>
          <p className="text-slate-700 italic">{log?.gratitude || '...................................................'}</p>
        </div>
        <div>
          <span className="font-bold block mb-1">دستاوردهای کلیدی:</span>
          <p className="text-slate-700 italic">{log?.dailyWins || '...................................................'}</p>
        </div>
      </div>
    </div>
  );
};
