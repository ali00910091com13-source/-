import React, { useState } from 'react';
import {
  Grid2X2,
  CheckCircle2,
  Circle,
  Plus,
  ArrowRight,
  Flame,
  Calendar,
  Users,
  Trash
} from 'lucide-react';
import { Task, TaskPriority, PlannerSettings } from '../types';
import { toPersianDigits } from '../utils/persianDate';
import { playChime } from '../utils/soundSynthesizer';

interface EisenhowerMatrixProps {
  tasks: Task[];
  currentDateStr: string;
  onUpdateTasks: (tasks: Task[]) => void;
  settings: PlannerSettings;
}

export const EisenhowerMatrix: React.FC<EisenhowerMatrixProps> = ({
  tasks,
  currentDateStr,
  onUpdateTasks,
  settings,
}) => {
  const [quickInput, setQuickInput] = useState<{ priority: TaskPriority | null; text: string }>({
    priority: null,
    text: '',
  });

  const dayTasks = tasks.filter((t) => t.date === currentDateStr);

  const quadrants: {
    id: TaskPriority;
    title: string;
    subtitle: string;
    badge: string;
    description: string;
    icon: React.ReactNode;
    cardBg: string;
    borderColor: string;
    headerBg: string;
  }[] = [
    {
      id: 'urgent-important',
      title: 'انجام فوری (Do First)',
      subtitle: 'فوری و مهم (Q1)',
      badge: 'بحران‌ها و ددلاین‌ها',
      description: 'کارهای کلیدی که ددلاین نزدیک دارند و حیاتی هستند',
      icon: <Flame className="w-4 h-4 text-rose-600" />,
      cardBg: 'bg-rose-50/50',
      borderColor: 'border-rose-200',
      headerBg: 'bg-rose-100 text-rose-800',
    },
    {
      id: 'important',
      title: 'برنامه‌ریزی کن (Schedule)',
      subtitle: 'مهم و غیرفوری (Q2)',
      badge: 'رشد و استراتژی',
      description: 'کارهای آینده‌ساز، یادگیری، سلامت و اهداف بلندمدت',
      icon: <Calendar className="w-4 h-4 text-amber-600" />,
      cardBg: 'bg-amber-50/50',
      borderColor: 'border-amber-200',
      headerBg: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'urgent',
      title: 'واگذار یا سریع حل کن (Delegate)',
      subtitle: 'فوری و غیرمهم (Q3)',
      badge: 'پاسخ‌دهی و تعاملات',
      description: 'کارهای فوری اما کم‌ارزش‌تر مانند ایمیل‌ها و هماهنگی‌ها',
      icon: <Users className="w-4 h-4 text-cyan-600" />,
      cardBg: 'bg-cyan-50/50',
      borderColor: 'border-cyan-200',
      headerBg: 'bg-cyan-100 text-cyan-800',
    },
    {
      id: 'low',
      title: 'حذف یا به حداقل برسان (Eliminate)',
      subtitle: 'غیرفوری و غیرمهم (Q4)',
      badge: 'اتلاف وقت',
      description: 'فعالیت‌های حاشیه‌ای که ارزش افزوده ایجاد نمی‌کنند',
      icon: <Trash className="w-4 h-4 text-gray-500" />,
      cardBg: 'bg-gray-50/60',
      borderColor: 'border-gray-200',
      headerBg: 'bg-gray-100 text-gray-700',
    },
  ];

  const toggleTaskCompleted = (taskId: string) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        const next = !t.completed;
        if (next && settings.soundEnabled) playChime('complete');
        return { ...t, completed: next };
      }
      return t;
    });
    onUpdateTasks(updated);
  };

  const handleMovePriority = (taskId: string, newPriority: TaskPriority) => {
    const updated = tasks.map((t) => (t.id === taskId ? { ...t, priority: newPriority } : t));
    onUpdateTasks(updated);
  };

  const handleAddQuickTask = (priority: TaskPriority) => {
    if (!quickInput.text.trim()) return;
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: quickInput.text.trim(),
      category: 'work',
      priority,
      completed: false,
      date: currentDateStr,
      subtasks: [],
      pomodorosTarget: 1,
      pomodorosDone: 0,
      createdAt: new Date().toISOString(),
    };
    onUpdateTasks([newTask, ...tasks]);
    if (settings.soundEnabled) playChime('start');
    setQuickInput({ priority: null, text: '' });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
            <Grid2X2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              ماتریس اولویت‌بندی آیزنهاور (Eisenhower Matrix)
            </h2>
            <p className="text-xs text-gray-500 font-medium">
              تفکیک هوشمندانه وظایف بر اساس اهمیت و فوریت برای حداکثر بازدهی ذهنی
            </p>
          </div>
        </div>
      </div>

      {/* 2x2 Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quadrants.map((q) => {
          const quadTasks = dayTasks.filter((t) => t.priority === q.id);
          const isAddingHere = quickInput.priority === q.id;

          return (
            <div
              key={q.id}
              className={`rounded-2xl border ${q.borderColor} ${q.cardBg} p-4 flex flex-col justify-between gap-3 min-h-[220px] transition shadow-2xs`}
            >
              <div>
                {/* Quadrant Header */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {q.icon}
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">{q.title}</h3>
                      <span className="text-[11px] text-gray-500">{q.subtitle}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border border-current/20 ${q.headerBg}`}>
                    {q.badge}
                  </span>
                </div>

                <p className="text-[11px] text-gray-600 mb-3 border-b border-gray-200 pb-2">
                  {q.description}
                </p>

                {/* Tasks in Quadrant */}
                <div className="space-y-2">
                  {quadTasks.length === 0 ? (
                    <div className="text-center py-4 text-xs text-gray-400 border border-dashed border-gray-200 rounded-xl bg-white/50">
                      موردی در این بخش وجود ندارد
                    </div>
                  ) : (
                    quadTasks.map((task) => (
                      <div
                        key={task.id}
                        className={`p-2.5 rounded-xl border bg-white border-gray-200 flex items-center justify-between gap-2 shadow-2xs ${
                          task.completed ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            onClick={() => toggleTaskCompleted(task.id)}
                            className="text-gray-400 hover:text-blue-600 transition cursor-pointer"
                          >
                            {task.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Circle className="w-4 h-4 text-gray-400" />
                            )}
                          </button>
                          <span
                            onClick={() => toggleTaskCompleted(task.id)}
                            className={`text-xs font-semibold cursor-pointer truncate ${
                              task.completed ? 'line-through text-gray-400' : 'text-gray-900'
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>

                        {/* Shift Priority Menu */}
                        <div className="flex items-center gap-1">
                          <select
                            value={task.priority}
                            onChange={(e) => handleMovePriority(task.id, e.target.value as TaskPriority)}
                            className="bg-gray-50 border border-gray-200 rounded text-[10px] text-gray-700 px-1 py-0.5 focus:outline-none"
                            title="تغییر خانه ماتریس"
                          >
                            <option value="urgent-important">Q1</option>
                            <option value="important">Q2</option>
                            <option value="urgent">Q3</option>
                            <option value="low">Q4</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Add Task to this Quadrant */}
              {isAddingHere ? (
                <div className="flex items-center gap-1.5 pt-2 border-t border-gray-200">
                  <input
                    type="text"
                    placeholder="عنوان وظیفه..."
                    value={quickInput.text}
                    onChange={(e) => setQuickInput({ ...quickInput, text: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddQuickTask(q.id)}
                    autoFocus
                    className="flex-1 bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={() => handleAddQuickTask(q.id)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    ثبت
                  </button>
                  <button
                    onClick={() => setQuickInput({ priority: null, text: '' })}
                    className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold cursor-pointer"
                  >
                    لغو
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setQuickInput({ priority: q.id, text: '' })}
                  className="w-full py-1.5 rounded-xl border border-dashed border-gray-300 hover:border-gray-400 hover:bg-white text-[11px] text-gray-500 hover:text-gray-800 transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>افزودن وظیفه به این بخش</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
