import React, { useState } from 'react';
import {
  Sparkles,
  CheckSquare,
  Clock,
  Flame,
  Target,
  LayoutTemplate,
  X
} from 'lucide-react';
import { Task, TimeBlock, Habit, TaskCategory, TaskPriority, PlannerSettings } from '../types';
import { playChime } from '../utils/soundSynthesizer';
import { CATEGORY_LABELS } from './TaskList';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDateStr: string;
  onAddTask: (task: Task) => void;
  onAddTimeBlock: (block: TimeBlock) => void;
  onAddHabit: (habit: Habit) => void;
  onAddPriority: (priorityText: string) => void;
  onApplyTemplate: (templateType: 'workday' | 'study' | 'light' | 'weekend') => void;
  settings: PlannerSettings;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  currentDateStr,
  onAddTask,
  onAddTimeBlock,
  onAddHabit,
  onAddPriority,
  onApplyTemplate,
  settings,
}) => {
  const [activeTab, setActiveTab] = useState<'task' | 'timeblock' | 'priority' | 'template'>('task');

  // Task Form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('work');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('urgent-important');
  const [taskTime, setTaskTime] = useState('');

  // TimeBlock Form
  const [blockTitle, setBlockTitle] = useState('');
  const [blockStart, setBlockStart] = useState('10:00');
  const [blockEnd, setBlockEnd] = useState('11:30');

  // Priority Form
  const [priorityText, setPriorityText] = useState('');

  if (!isOpen) return null;

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    onAddTask({
      id: `task-${Date.now()}`,
      title: taskTitle.trim(),
      category: taskCategory,
      priority: taskPriority,
      time: taskTime || undefined,
      completed: false,
      date: currentDateStr,
      subtasks: [],
      pomodorosTarget: 1,
      pomodorosDone: 0,
      createdAt: new Date().toISOString(),
    });

    if (settings.soundEnabled) playChime('start');
    setTaskTitle('');
    onClose();
  };

  const handleSubmitBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;

    onAddTimeBlock({
      id: `tb-${Date.now()}`,
      date: currentDateStr,
      startTime: blockStart,
      endTime: blockEnd,
      title: blockTitle.trim(),
      category: 'work',
      color: 'indigo',
      completed: false,
    });

    if (settings.soundEnabled) playChime('start');
    setBlockTitle('');
    onClose();
  };

  const handleSubmitPriority = (e: React.FormEvent) => {
    e.preventDefault();
    if (!priorityText.trim()) return;
    onAddPriority(priorityText.trim());
    if (settings.soundEnabled) playChime('start');
    setPriorityText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">ثبت سریع اطلاعات روزانه</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab selection */}
        <div className="flex border-b border-gray-200 p-2 gap-1 bg-gray-50">
          <button
            onClick={() => setActiveTab('task')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'task' ? 'bg-blue-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>وظیفه</span>
          </button>
          <button
            onClick={() => setActiveTab('timeblock')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'timeblock' ? 'bg-blue-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>بلاک زمانی</span>
          </button>
          <button
            onClick={() => setActiveTab('priority')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'priority' ? 'bg-amber-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>اولویت اصلی</span>
          </button>
          <button
            onClick={() => setActiveTab('template')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'template' ? 'bg-purple-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>قالب روز</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5">
          {activeTab === 'task' && (
            <form onSubmit={handleSubmitTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">عنوان کار یا وظیفه:</label>
                <input
                  type="text"
                  placeholder="عنوان وظیفه را وارد کنید..."
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  autoFocus
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">دسته‌بندی:</label>
                  <select
                    value={taskCategory}
                    onChange={(e) => setTaskCategory(e.target.value as TaskCategory)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 text-gray-900 focus:outline-none focus:border-blue-500"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">زمان تخمینی (ساعت):</label>
                  <input
                    type="time"
                    value={taskTime}
                    onChange={(e) => setTaskTime(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
              >
                ثبت وظیفه
              </button>
            </form>
          )}

          {activeTab === 'timeblock' && (
            <form onSubmit={handleSubmitBlock} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">عنوان بلاک زمانی:</label>
                <input
                  type="text"
                  placeholder="مثلاً: کار عمیق روی پروژه..."
                  value={blockTitle}
                  onChange={(e) => setBlockTitle(e.target.value)}
                  autoFocus
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">از ساعت:</label>
                  <input
                    type="time"
                    value={blockStart}
                    onChange={(e) => setBlockStart(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">تا ساعت:</label>
                  <input
                    type="time"
                    value={blockEnd}
                    onChange={(e) => setBlockEnd(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
              >
                ثبت بلاک زمانی
              </button>
            </form>
          )}

          {activeTab === 'priority' && (
            <form onSubmit={handleSubmitPriority} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">عنوان اولویت حیاتی امروز:</label>
                <input
                  type="text"
                  placeholder="مهم‌ترین هدفی که امروز باید حتماً محقق شود..."
                  value={priorityText}
                  onChange={(e) => setPriorityText(e.target.value)}
                  autoFocus
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
              >
                ثبت در ۳ اولویت اصلی
              </button>
            </form>
          )}

          {activeTab === 'template' && (
            <div className="space-y-2.5">
              <p className="text-xs text-gray-500 mb-3 font-medium">
                بارگذاری ساختار آماده جدول زمان‌بندی و وظایف متناسب با نوع روز:
              </p>

              <button
                onClick={() => {
                  onApplyTemplate('workday');
                  onClose();
                }}
                className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 text-right transition flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-blue-900">🏢 روز کاری پربازده (Deep Work)</div>
                  <div className="text-[11px] text-gray-500">بلاک‌های کار عمیق صبح، جلسات بعدازظهر و ورزش غروب</div>
                </div>
                <span className="text-xs text-blue-600 font-bold">اعمال</span>
              </button>

              <button
                onClick={() => {
                  onApplyTemplate('study');
                  onClose();
                }}
                className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-200 hover:border-purple-400 hover:bg-purple-50/50 text-right transition flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-purple-900">📚 روز یادگیری و آزمون</div>
                  <div className="text-[11px] text-gray-500">پومودوروهای پیوسته، مرور خلاصه درس‌ها و استراحت مغزی</div>
                </div>
                <span className="text-xs text-purple-600 font-bold">اعمال</span>
              </button>

              <button
                onClick={() => {
                  onApplyTemplate('weekend');
                  onClose();
                }}
                className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50/50 text-right transition flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-emerald-900">🌿 روتین آخر هفته و ریکاوری</div>
                  <div className="text-[11px] text-gray-500">ورزش طبیعت، زمان با خانواده، بازتاب هفتگی و شارژ ذهنی</div>
                </div>
                <span className="text-xs text-emerald-600 font-bold">اعمال</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
