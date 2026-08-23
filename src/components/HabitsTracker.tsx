import React, { useState } from 'react';
import {
  Flame,
  Droplets,
  Plus,
  Trash2,
  CheckCircle,
  Activity,
  BookOpen,
  Smile,
  CalendarCheck,
  Moon,
  Sparkles,
  Zap
} from 'lucide-react';
import { Habit, TaskCategory, PlannerSettings } from '../types';
import { toPersianDigits, shiftDate } from '../utils/persianDate';
import { playChime } from '../utils/soundSynthesizer';
import confetti from 'canvas-confetti';

interface HabitsTrackerProps {
  habits: Habit[];
  currentDateStr: string;
  waterGlasses: number;
  onUpdateWaterGlasses: (count: number) => void;
  onUpdateHabits: (habits: Habit[]) => void;
  settings: PlannerSettings;
}

const HABIT_ICONS: Record<string, React.ReactNode> = {
  Droplets: <Droplets className="w-4 h-4" />,
  Activity: <Activity className="w-4 h-4" />,
  BookOpen: <BookOpen className="w-4 h-4" />,
  Smile: <Smile className="w-4 h-4" />,
  CalendarCheck: <CalendarCheck className="w-4 h-4" />,
  Moon: <Moon className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
};

export const HabitsTracker: React.FC<HabitsTrackerProps> = ({
  habits,
  currentDateStr,
  waterGlasses,
  onUpdateWaterGlasses,
  onUpdateHabits,
  settings,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('health');
  const [newIcon, setNewIcon] = useState('Activity');

  // Calculate streak for a habit
  const calculateStreak = (habit: Habit): number => {
    let streak = 0;
    let checkDate = currentDateStr;
    while (true) {
      const count = habit.completedDates[checkDate] || 0;
      if (count >= habit.targetPerDay) {
        streak++;
        checkDate = shiftDate(checkDate, -1);
      } else {
        break;
      }
    }
    return streak;
  };

  const toggleHabitToday = (habitId: string) => {
    const updated = habits.map((h) => {
      if (h.id === habitId) {
        const currentCount = h.completedDates[currentDateStr] || 0;
        const nextCount = currentCount >= h.targetPerDay ? 0 : h.targetPerDay;
        if (nextCount > currentCount && settings.soundEnabled) {
          playChime('complete');
        }
        return {
          ...h,
          completedDates: {
            ...h.completedDates,
            [currentDateStr]: nextCount,
          },
        };
      }
      return h;
    });

    onUpdateHabits(updated);

    const allDone = updated.every((h) => (h.completedDates[currentDateStr] || 0) >= h.targetPerDay);
    if (allDone && updated.length > 0) {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
    }
  };

  const handleWaterClick = (glassIndex: number) => {
    const newCount = glassIndex === waterGlasses ? glassIndex - 1 : glassIndex;
    onUpdateWaterGlasses(newCount);
    if (settings.soundEnabled) playChime('complete');
    if (newCount >= settings.waterGoalGlasses) {
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
    }
  };

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newHabit: Habit = {
      id: `hab-${Date.now()}`,
      title: newTitle.trim(),
      icon: newIcon,
      category: newCategory,
      targetPerDay: 1,
      completedDates: {},
      color: 'indigo',
    };

    onUpdateHabits([...habits, newHabit]);
    if (settings.soundEnabled) playChime('start');
    setNewTitle('');
    setIsAdding(false);
  };

  const handleDeleteHabit = (id: string) => {
    onUpdateHabits(habits.filter((h) => h.id !== id));
  };

  const doneCount = habits.filter((h) => (h.completedDates[currentDateStr] || 0) >= h.targetPerDay).length;

  return (
    <div className="space-y-4">
      {/* Water Intake Tracker Box */}
      <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 sm:p-5 shadow-xs relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700">
              <Droplets className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-blue-950">
                ردیاب نوشیدن آب و هیدراتاسیون روزانه
              </h3>
              <p className="text-xs text-gray-600 font-medium">
                هدف روزانه: {settings.showPersianNumbers ? toPersianDigits(settings.waterGoalGlasses) : settings.waterGoalGlasses} لیوان آب برای سلامت و انرژی مغز
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-blue-100 text-blue-800 border border-blue-200">
              {settings.showPersianNumbers ? toPersianDigits(waterGlasses) : waterGlasses} / {settings.showPersianNumbers ? toPersianDigits(settings.waterGoalGlasses) : settings.waterGoalGlasses} لیوان
            </span>
          </div>
        </div>

        {/* 8 Interactive Glass Buttons */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {Array.from({ length: settings.waterGoalGlasses }, (_, i) => i + 1).map((num) => {
            const isFilled = num <= waterGlasses;
            return (
              <button
                key={num}
                id={`water-glass-${num}`}
                onClick={() => handleWaterClick(num)}
                className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border transition-all cursor-pointer ${
                  isFilled
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs scale-105'
                    : 'bg-white border-gray-200 text-gray-400 hover:border-blue-300 hover:text-blue-600'
                }`}
                title={`لیوان شماره ${num}`}
              >
                <Droplets className={`w-5 h-5 mb-1 ${isFilled ? 'fill-current text-white' : 'text-gray-400'}`} />
                <span className="text-[10px] font-bold">
                  {settings.showPersianNumbers ? toPersianDigits(num) : num}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Habits & Routines Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-gray-900">
                  عادت‌ها و روتین‌های روزانه
                </h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                  {settings.showPersianNumbers ? toPersianDigits(doneCount) : doneCount} از {settings.showPersianNumbers ? toPersianDigits(habits.length) : habits.length} تکمیل شده
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">
                ایجاد استمرار و زنجیره موفقیت با تکرار روزانه عادات مثبت
              </p>
            </div>
          </div>

          <button
            id="add-habit-btn"
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>عادت جدید</span>
          </button>
        </div>

        {/* Create Habit Form */}
        {isAdding && (
          <form onSubmit={handleCreateHabit} className="bg-emerald-50/40 border border-emerald-200 rounded-xl p-4 space-y-3 shadow-2xs">
            <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              تعریف عادت جدید
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="عنوان عادت (مثلاً: ۲۰ دقیقه مطالعه)..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                autoFocus
                className="col-span-2 bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-emerald-500"
              />
              <select
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
                className="bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:border-emerald-500"
              >
                <option value="Activity">🏃 ورزش و تحرک</option>
                <option value="BookOpen">📖 مطالعه و کتاب</option>
                <option value="Smile">🧘 مدیتیشن و آرامش</option>
                <option value="CalendarCheck">📋 برنامه‌ریزی</option>
                <option value="Moon">🌙 خواب و استراحت</option>
                <option value="Zap">⚡ انرژی و تمرکز</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-emerald-100">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                ثبت عادت
              </button>
            </div>
          </form>
        )}

        {/* Habits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {habits.map((habit) => {
            const count = habit.completedDates[currentDateStr] || 0;
            const isDone = count >= habit.targetPerDay;
            const streak = calculateStreak(habit);
            const iconComponent = HABIT_ICONS[habit.icon] || <Activity className="w-4 h-4" />;

            return (
              <div
                key={habit.id}
                className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                  isDone
                    ? 'bg-emerald-50/40 border-emerald-200 shadow-2xs'
                    : 'bg-white border-gray-200 hover:border-gray-300 shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                        isDone
                          ? 'bg-emerald-100 border-emerald-200 text-emerald-700'
                          : 'bg-gray-100 border-gray-200 text-gray-500'
                      }`}
                    >
                      {iconComponent}
                    </div>
                    <div>
                      <h4 className={`text-xs font-bold ${isDone ? 'text-emerald-950' : 'text-gray-900'}`}>
                        {habit.title}
                      </h4>
                      <div className="flex items-center gap-1.5 text-[11px] text-amber-700 font-semibold mt-0.5">
                        <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>
                          {settings.showPersianNumbers ? toPersianDigits(streak) : streak} روز پی‌درپی
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteHabit(habit.id)}
                    className="p-1 text-gray-400 hover:text-rose-600 transition cursor-pointer"
                    title="حذف عادت"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Big checkoff button */}
                <button
                  id={`habit-toggle-${habit.id}`}
                  onClick={() => toggleHabitToday(habit.id)}
                  className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
                    isDone
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200'
                  }`}
                >
                  <CheckCircle className={`w-4 h-4 ${isDone ? 'fill-current' : ''}`} />
                  <span>{isDone ? 'امروز انجام شد ✓' : 'ثبت انجام امروز'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
