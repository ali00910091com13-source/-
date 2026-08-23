import React, { useState, useEffect } from 'react';
import {
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar,
  Layers,
  Sparkles,
  Edit2
} from 'lucide-react';
import { TimeBlock, TaskCategory, Task, PlannerSettings } from '../types';
import { toPersianDigits } from '../utils/persianDate';
import { CATEGORY_LABELS } from './TaskList';
import { playChime } from '../utils/soundSynthesizer';

interface TimelineScheduleProps {
  timeBlocks: TimeBlock[];
  tasks: Task[];
  currentDateStr: string;
  isToday: boolean;
  onUpdateTimeBlocks: (blocks: TimeBlock[]) => void;
  settings: PlannerSettings;
}

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  indigo: { bg: 'bg-indigo-50/80', border: 'border-indigo-200', text: 'text-indigo-900', dot: 'bg-indigo-600' },
  blue: { bg: 'bg-blue-50/80', border: 'border-blue-200', text: 'text-blue-900', dot: 'bg-blue-600' },
  emerald: { bg: 'bg-emerald-50/80', border: 'border-emerald-200', text: 'text-emerald-900', dot: 'bg-emerald-600' },
  amber: { bg: 'bg-amber-50/80', border: 'border-amber-200', text: 'text-amber-900', dot: 'bg-amber-600' },
  purple: { bg: 'bg-purple-50/80', border: 'border-purple-200', text: 'text-purple-900', dot: 'bg-purple-600' },
  cyan: { bg: 'bg-cyan-50/80', border: 'border-cyan-200', text: 'text-cyan-900', dot: 'bg-cyan-600' },
  rose: { bg: 'bg-rose-50/80', border: 'border-rose-200', text: 'text-rose-900', dot: 'bg-rose-600' },
};

// Available timeline hours (06:00 to 23:00)
const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 6 to 23

export const TimelineSchedule: React.FC<TimelineScheduleProps> = ({
  timeBlocks,
  tasks,
  currentDateStr,
  isToday,
  onUpdateTimeBlocks,
  settings,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [category, setCategory] = useState<TaskCategory>('work');
  const [color, setColor] = useState('indigo');
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [currentTimeMinutes, setCurrentTimeMinutes] = useState(0);

  // Filter blocks for current date
  const dayBlocks = timeBlocks
    .filter((b) => b.date === currentDateStr)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Current time tracker for red line indicator
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeMinutes(now.getHours() * 60 + now.getMinutes());
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const openAddForHour = (hour: number) => {
    const start = `${String(hour).padStart(2, '0')}:00`;
    const end = `${String(hour + 1).padStart(2, '0')}:00`;
    setTitle('');
    setStartTime(start);
    setEndTime(end);
    setCategory('work');
    setColor('indigo');
    setSelectedTaskId('');
    setEditingBlockId(null);
    setIsModalOpen(true);
  };

  const openEdit = (block: TimeBlock) => {
    setTitle(block.title);
    setStartTime(block.startTime);
    setEndTime(block.endTime);
    setCategory(block.category);
    setColor(block.color || 'indigo');
    setSelectedTaskId(block.taskId || '');
    setEditingBlockId(block.id);
    setIsModalOpen(true);
  };

  const handleSaveBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingBlockId) {
      const updated = timeBlocks.map((b) =>
        b.id === editingBlockId
          ? {
              ...b,
              title: title.trim(),
              startTime,
              endTime,
              category,
              color,
              taskId: selectedTaskId || undefined,
            }
          : b
      );
      onUpdateTimeBlocks(updated);
    } else {
      const newBlock: TimeBlock = {
        id: `tb-${Date.now()}`,
        date: currentDateStr,
        startTime,
        endTime,
        title: title.trim(),
        category,
        color,
        taskId: selectedTaskId || undefined,
        completed: false,
      };
      onUpdateTimeBlocks([...timeBlocks, newBlock]);
      if (settings.soundEnabled) playChime('start');
    }

    setIsModalOpen(false);
    setEditingBlockId(null);
  };

  const handleDeleteBlock = (id: string) => {
    onUpdateTimeBlocks(timeBlocks.filter((b) => b.id !== id));
  };

  const toggleBlockCompleted = (id: string) => {
    const updated = timeBlocks.map((b) => {
      if (b.id === id) {
        const next = !b.completed;
        if (next && settings.soundEnabled) playChime('complete');
        return { ...b, completed: next };
      }
      return b;
    });
    onUpdateTimeBlocks(updated);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              جدول زمانی و بلوک‌بندی ساعتی (Time-Blocking)
            </h2>
            <p className="text-xs text-gray-500 font-medium">
              تخصیص زمان هوشمند برای وظایف روز و جلوگیری از اتلاف وقت
            </p>
          </div>
        </div>

        <button
          id="add-timeblock-btn"
          onClick={() => openAddForHour(9)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن بلوک زمانی</span>
        </button>
      </div>

      {/* Hourly Timeline View */}
      <div className="relative space-y-2 py-2">
        {/* Real-time Indicator Line if viewing Today */}
        {isToday && currentTimeMinutes >= 6 * 60 && currentTimeMinutes <= 24 * 60 && (
          <div
            className="absolute left-0 right-0 z-20 flex items-center pointer-events-none"
            style={{
              top: `${((currentTimeMinutes - 6 * 60) / (18 * 60)) * 100}%`,
            }}
          >
            <div className="w-3 h-3 rounded-full bg-rose-500 border-2 border-white shadow-md -mr-1.5" />
            <div className="flex-1 h-0.5 bg-rose-500/80 shadow-xs" />
            <span className="text-[10px] bg-rose-600 text-white font-bold px-1.5 py-0.5 rounded shadow-xs">
              اکنون
            </span>
          </div>
        )}

        {/* Hour Rows */}
        {HOURS.map((hour) => {
          const hourStr = `${String(hour).padStart(2, '0')}:00`;

          // Find blocks that overlap with this hour
          const blocksInHour = dayBlocks.filter((b) => {
            return b.startTime <= hourStr && b.endTime > hourStr;
          });

          return (
            <div
              key={hour}
              className="flex items-start gap-3 min-h-[56px] group/hour border-b border-gray-100 pb-2"
            >
              {/* Hour Label */}
              <div className="w-14 text-left sm:text-right shrink-0 pt-1">
                <span className="text-xs font-bold text-gray-500 group-hover/hour:text-gray-900 transition">
                  {settings.showPersianNumbers ? toPersianDigits(hourStr) : hourStr}
                </span>
              </div>

              {/* Slot Content Area */}
              <div className="flex-1 space-y-1.5">
                {blocksInHour.length > 0 ? (
                  blocksInHour.map((b) => {
                    const col = COLOR_MAP[b.color || 'indigo'] || COLOR_MAP.indigo;
                    return (
                      <div
                        key={b.id}
                        className={`p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${col.bg} ${col.border} ${
                          b.completed ? 'opacity-60' : 'shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            onClick={() => toggleBlockCompleted(b.id)}
                            className="text-gray-400 hover:text-blue-600 transition cursor-pointer"
                          >
                            {b.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Circle className="w-4 h-4 text-gray-400" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold ${col.text} ${b.completed ? 'line-through' : ''}`}>
                                {b.title}
                              </span>
                              <span className="text-[10px] bg-white/80 px-1.5 py-0.5 rounded text-gray-700 border border-gray-200 font-mono">
                                {settings.showPersianNumbers ? toPersianDigits(b.startTime) : b.startTime} - {settings.showPersianNumbers ? toPersianDigits(b.endTime) : b.endTime}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 opacity-0 group-hover/hour:opacity-100 transition">
                          <button
                            onClick={() => openEdit(b)}
                            className="p-1 text-gray-400 hover:text-blue-600 rounded hover:bg-white transition cursor-pointer"
                            title="ویرایش"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteBlock(b.id)}
                            className="p-1 text-gray-400 hover:text-rose-600 rounded hover:bg-white transition cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <button
                    onClick={() => openAddForHour(hour)}
                    className="w-full text-right h-8 rounded-lg border border-transparent hover:border-dashed hover:border-gray-300 hover:bg-gray-50 text-[11px] text-gray-400 hover:text-gray-700 px-3 flex items-center transition cursor-pointer"
                  >
                    + افزودن بلاک زمانی به ساعت {settings.showPersianNumbers ? toPersianDigits(hourStr) : hourStr}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Time Block Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-md p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                {editingBlockId ? 'ویرایش بلوک زمانی' : 'افزودن بلوک زمانی جدید'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-xs text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                بستن
              </button>
            </div>

            <form onSubmit={handleSaveBlock} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-600 font-medium mb-1">عنوان فعالیت یا بلوک</label>
                <input
                  type="text"
                  placeholder="مثلاً: جلسه تحلیل نیازها، مطالعه کتاب..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-600 font-medium mb-1">ساعت شروع</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 text-gray-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">ساعت پایان</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 text-gray-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-600 font-medium mb-1">دسته‌بندی</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 text-gray-800 focus:outline-none focus:border-blue-500"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([cat, info]) => (
                      <option key={cat} value={cat}>{info.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-600 font-medium mb-1">رنگ برچسب</label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {Object.keys(COLOR_MAP).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                          color === c ? 'border-gray-900 scale-110' : 'border-transparent opacity-80'
                        }`}
                        style={{
                          backgroundColor:
                            c === 'indigo' ? '#6366f1' :
                            c === 'blue' ? '#3b82f6' :
                            c === 'emerald' ? '#10b981' :
                            c === 'amber' ? '#f59e0b' :
                            c === 'purple' ? '#a855f7' :
                            c === 'cyan' ? '#06b6d4' : '#f43f5e'
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Link to existing Task */}
              {tasks.length > 0 && (
                <div>
                  <label className="block text-gray-600 font-medium mb-1">متصل کردن به یک وظیفه موجود (اختیاری)</label>
                  <select
                    value={selectedTaskId}
                    onChange={(e) => {
                      setSelectedTaskId(e.target.value);
                      const target = tasks.find((t) => t.id === e.target.value);
                      if (target && !title) setTitle(target.title);
                    }}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 text-gray-800 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">-- بدون اتصال مستقیم --</option>
                    {tasks.filter((t) => t.date === currentDateStr).map((t) => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  ذخیره
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
