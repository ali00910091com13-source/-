import React from 'react';
import {
  Heart,
  Smile,
  Meh,
  Frown,
  BatteryCharging,
  Trophy,
  FileText,
  Sparkles,
  Zap
} from 'lucide-react';
import { DailyLog, MoodType, PlannerSettings } from '../types';
import { toPersianDigits } from '../utils/persianDate';

interface DailyReflectionProps {
  log: DailyLog;
  onUpdateLog: (log: DailyLog) => void;
  settings: PlannerSettings;
}

const MOODS: { type: MoodType; label: string; emoji: string; color: string }[] = [
  { type: 'great', label: 'عالی و پرانرژی', emoji: '🌟', color: 'border-amber-400 bg-amber-50 text-amber-900' },
  { type: 'good', label: 'خوب و باانگیزه', emoji: '😊', color: 'border-emerald-400 bg-emerald-50 text-emerald-900' },
  { type: 'neutral', label: 'معمولی و آرام', emoji: '😐', color: 'border-blue-400 bg-blue-50 text-blue-900' },
  { type: 'tired', label: 'خسته یا کم‌انرژی', emoji: '🥱', color: 'border-purple-400 bg-purple-50 text-purple-900' },
  { type: 'stressed', label: 'پراسترس و شلوغ', emoji: '🤯', color: 'border-rose-400 bg-rose-50 text-rose-900' },
];

export const DailyReflection: React.FC<DailyReflectionProps> = ({
  log,
  onUpdateLog,
  settings,
}) => {
  const handleMoodSelect = (mood: MoodType) => {
    onUpdateLog({ ...log, mood, lastUpdated: new Date().toISOString() });
  };

  const handleEnergySelect = (energy: number) => {
    onUpdateLog({ ...log, energyLevel: energy, lastUpdated: new Date().toISOString() });
  };

  const handleFieldChange = (field: keyof DailyLog, value: string) => {
    onUpdateLog({ ...log, [field]: value, lastUpdated: new Date().toISOString() });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 pb-3 border-b border-gray-200">
        <div className="w-9 h-9 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center text-pink-600">
          <Heart className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">
            بازتاب، حال و هوای روحی و یادداشت روزانه
          </h2>
          <p className="text-xs text-gray-500 font-medium">
            بررسی حس و حال درونی، ثبت قدردانی و درس‌آموخته‌های امروز
          </p>
        </div>
      </div>

      {/* Mood and Energy row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mood Selector */}
        <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-200 space-y-2.5">
          <label className="block text-xs font-bold text-gray-800">
            حال و هوای غالب امروز شما:
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {MOODS.map((m) => {
              const isSelected = log.mood === m.type;
              return (
                <button
                  key={m.type}
                  id={`mood-${m.type}`}
                  onClick={() => handleMoodSelect(m.type)}
                  className={`py-2 px-1 rounded-xl text-center border transition-all cursor-pointer ${
                    isSelected
                      ? `${m.color} scale-105 font-bold shadow-2xs`
                      : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-900'
                  }`}
                  title={m.label}
                >
                  <div className="text-xl mb-1">{m.emoji}</div>
                  <div className="text-[10px] truncate">{m.label.split(' ')[0]}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Energy Meter */}
        <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-600" />
              سطح انرژی امروز (از ۵):
            </label>
            <span className="text-xs font-bold text-amber-700 font-mono">
              {settings.showPersianNumbers ? toPersianDigits(log.energyLevel || 4) : log.energyLevel || 4} / ۵
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((lvl) => {
              const isSelected = (log.energyLevel || 4) >= lvl;
              return (
                <button
                  key={lvl}
                  onClick={() => handleEnergySelect(lvl)}
                  className={`h-8 rounded-xl border font-bold text-xs transition cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 border-amber-500 text-white shadow-xs'
                      : 'bg-white border-gray-200 text-gray-400 hover:border-amber-300 hover:text-gray-700'
                  }`}
                >
                  {settings.showPersianNumbers ? toPersianDigits(lvl) : lvl}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Gratitude & Wins prompts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Gratitude */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-amber-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            امروز بابت چه چیزهایی شکرگزار و خشنودم؟
          </label>
          <textarea
            rows={2}
            value={log.gratitude}
            onChange={(e) => handleFieldChange('gratitude', e.target.value)}
            placeholder="مثلاً: سلامتی خانواده، پیشرفت در کار، هوای مطبوع صبح..."
            className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 leading-relaxed"
          />
        </div>

        {/* Daily Wins */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-emerald-800 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-emerald-600" />
            بزرگترین دستاوردها یا آموخته‌های امروز من:
          </label>
          <textarea
            rows={2}
            value={log.dailyWins}
            onChange={(e) => handleFieldChange('dailyWins', e.target.value)}
            placeholder="مثلاً: حل مشکل فنی پروژه، تکمیل تمام اولویت‌های صبح..."
            className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 leading-relaxed"
          />
        </div>
      </div>

      {/* Scratchpad & Notes */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-blue-800 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-blue-600" />
          دفترچه یادداشت‌های سریع و ایده‌ها (Scratchpad):
        </label>
        <textarea
          rows={3}
          value={log.notes}
          onChange={(e) => handleFieldChange('notes', e.target.value)}
          placeholder="نکات مهم جلسات، ایده‌های ناگهانی، لیست خرید یا یادآوری‌های روز..."
          className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 leading-relaxed"
        />
      </div>
    </div>
  );
};
