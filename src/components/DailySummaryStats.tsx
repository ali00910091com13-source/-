import React from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  Droplets,
  TrendingUp,
  Target,
  Award,
  Zap
} from 'lucide-react';
import { Task, TimeBlock, Habit, PlannerSettings, DailyLog } from '../types';
import { toPersianDigits, getWeekDays, getFormattedDateInfo } from '../utils/persianDate';
import { CATEGORY_LABELS } from './TaskList';

interface DailySummaryStatsProps {
  tasks: Task[];
  timeBlocks: TimeBlock[];
  habits: Habit[];
  currentDateStr: string;
  waterGlasses: number;
  log?: DailyLog;
  settings: PlannerSettings;
  onSelectDate: (dateStr: string) => void;
}

export const DailySummaryStats: React.FC<DailySummaryStatsProps> = ({
  tasks,
  timeBlocks,
  habits,
  currentDateStr,
  waterGlasses,
  log,
  settings,
  onSelectDate,
}) => {
  const dayTasks = tasks.filter((t) => t.date === currentDateStr);
  const completedTasks = dayTasks.filter((t) => t.completed);
  const totalTasks = dayTasks.length;
  const taskPercent = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  const dayBlocks = timeBlocks.filter((b) => b.date === currentDateStr);
  const completedBlocks = dayBlocks.filter((b) => b.completed);

  const doneHabits = habits.filter((h) => (h.completedDates[currentDateStr] || 0) >= h.targetPerDay);
  const habitPercent = habits.length > 0 ? Math.round((doneHabits.length / habits.length) * 100) : 0;

  const totalPomodorosDone = dayTasks.reduce((acc, t) => acc + (t.pomodorosDone || 0), 0);

  // Category distribution
  const categoryCounts: Record<string, number> = {};
  dayTasks.forEach((t) => {
    categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
  });

  // 7-day week overview
  const weekDays = getWeekDays(currentDateStr);

  return (
    <div className="space-y-4">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Metric 1: Tasks Completion */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-gray-500 font-medium">پیشرفت وظایف امروز</span>
            <div className="text-2xl font-bold text-gray-900 mt-1">
              {settings.showPersianNumbers ? toPersianDigits(taskPercent) : taskPercent}٪
            </div>
            <span className="text-[11px] text-blue-600 font-medium">
              {settings.showPersianNumbers ? toPersianDigits(completedTasks.length) : completedTasks.length} از {settings.showPersianNumbers ? toPersianDigits(totalTasks) : totalTasks} وظیفه
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2: Pomodoros Done */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-gray-500 font-medium">سشن‌های پومودورو</span>
            <div className="text-2xl font-bold text-rose-600 mt-1">
              {settings.showPersianNumbers ? toPersianDigits(totalPomodorosDone) : totalPomodorosDone} <span className="text-sm text-gray-500 font-normal">بلاک</span>
            </div>
            <span className="text-[11px] text-gray-500 font-medium">
              ~ {settings.showPersianNumbers ? toPersianDigits(totalPomodorosDone * 25) : totalPomodorosDone * 25} دقیقه تمرکز عمیق
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3: Habit Consistency */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-gray-500 font-medium">استمرار عادات روزانه</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {settings.showPersianNumbers ? toPersianDigits(habitPercent) : habitPercent}٪
            </div>
            <span className="text-[11px] text-emerald-600 font-medium">
              {settings.showPersianNumbers ? toPersianDigits(doneHabits.length) : doneHabits.length} از {settings.showPersianNumbers ? toPersianDigits(habits.length) : habits.length} روتین
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <Flame className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4: Water & Energy */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-gray-500 font-medium">سلامت و هیدراتاسیون</span>
            <div className="text-2xl font-bold text-cyan-600 mt-1">
              {settings.showPersianNumbers ? toPersianDigits(waterGlasses) : waterGlasses} <span className="text-sm text-gray-500 font-normal">لیوان</span>
            </div>
            <span className="text-[11px] text-amber-600 font-medium">
              انرژی: {settings.showPersianNumbers ? toPersianDigits(log?.energyLevel || 4) : log?.energyLevel || 4} از ۵
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600">
            <Droplets className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Week overview calendar matrix */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            نمای هفته جاری (شنبه تا جمعه)
          </h3>
          <span className="text-xs text-gray-500 font-medium">کلیک روی هر روز برای مشاهده و برنامه‌ریزی</span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((dateStr) => {
            const info = getFormattedDateInfo(dateStr, settings.showPersianNumbers);
            const isSelected = dateStr === currentDateStr;
            const dayTasksCount = tasks.filter((t) => t.date === dateStr);
            const dayTasksCompleted = dayTasksCount.filter((t) => t.completed).length;

            return (
              <button
                key={dateStr}
                onClick={() => onSelectDate(dateStr)}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs font-bold'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-900'
                }`}
              >
                <div className="text-[11px] font-semibold mb-1 text-gray-500">
                  {info.persianDayName.replace('شنبه', 'ش').replace('یک', '۱').replace('دو', '۲').replace('سه', '۳').replace('چهار', '۴').replace('پنج', '۵').replace('جمعه', 'ج')}
                </div>
                <div className="text-sm font-bold text-gray-900">
                  {settings.showPersianNumbers ? toPersianDigits(info.jalaliDay) : info.jalaliDay}
                </div>
                <div className="text-[10px] text-blue-600 mt-1 font-mono">
                  {settings.showPersianNumbers ? toPersianDigits(dayTasksCompleted) : dayTasksCompleted}/{settings.showPersianNumbers ? toPersianDigits(dayTasksCount.length) : dayTasksCount.length}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Allocation */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-purple-600" />
          توزیع وظایف بر اساس دسته‌بندی موضوعی
        </h3>

        <div className="space-y-2.5">
          {Object.entries(CATEGORY_LABELS).map(([catKey, info]) => {
            const count = categoryCounts[catKey] || 0;
            const percent = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;

            if (count === 0 && totalTasks > 0) return null;

            return (
              <div key={catKey} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-800 font-medium">{info.label}</span>
                  <span className="text-gray-500 font-mono">
                    {settings.showPersianNumbers ? toPersianDigits(count) : count} وظیفه ({settings.showPersianNumbers ? toPersianDigits(percent) : percent}٪)
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden border border-gray-200">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
