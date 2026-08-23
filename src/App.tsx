/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { TopPriorities } from './components/TopPriorities';
import { TaskList } from './components/TaskList';
import { TimelineSchedule } from './components/TimelineSchedule';
import { EisenhowerMatrix } from './components/EisenhowerMatrix';
import { HabitsTracker } from './components/HabitsTracker';
import { FocusPomodoro } from './components/FocusPomodoro';
import { DailyReflection } from './components/DailyReflection';
import { DailySummaryStats } from './components/DailySummaryStats';
import { PrintDailySheet } from './components/PrintDailySheet';
import { QuickAddModal } from './components/QuickAddModal';
import { SettingsAndBackupModal } from './components/SettingsAndBackupModal';

import {
  Task,
  TimeBlock,
  Habit,
  DailyLog,
  ViewMode,
  PlannerSettings
} from './types';
import {
  loadSettings,
  saveSettings,
  loadTasks,
  saveTasks,
  loadTimeBlocks,
  saveTimeBlocks,
  loadHabits,
  saveHabits,
  loadDailyLogs,
  saveDailyLogs
} from './utils/storage';
import { formatISODate } from './utils/persianDate';
import { getInitialDailyLog } from './utils/initialData';

export default function App() {
  const todayStr = formatISODate(new Date());

  const [currentDateStr, setCurrentDateStr] = useState<string>(todayStr);
  const [viewMode, setViewMode] = useState<ViewMode>('day-planner');

  // Persistence States
  const [settings, setSettings] = useState<PlannerSettings>(loadSettings);
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks(todayStr));
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>(() => loadTimeBlocks(todayStr));
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits(todayStr));
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLog>>(() => loadDailyLogs(todayStr));

  // Modal / Focus Station States
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isFocusTimerOpen, setIsFocusTimerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activePomodoroTaskId, setActivePomodoroTaskId] = useState<string | undefined>(undefined);

  // Sync to Storage
  const handleUpdateTasks = useCallback((newTasks: Task[]) => {
    setTasks(newTasks);
    saveTasks(newTasks);
  }, []);

  const handleUpdateTimeBlocks = useCallback((newBlocks: TimeBlock[]) => {
    setTimeBlocks(newBlocks);
    saveTimeBlocks(newBlocks);
  }, []);

  const handleUpdateHabits = useCallback((newHabits: Habit[]) => {
    setHabits(newHabits);
    saveHabits(newHabits);
  }, []);

  const handleUpdateDailyLogs = useCallback((newLogs: Record<string, DailyLog>) => {
    setDailyLogs(newLogs);
    saveDailyLogs(newLogs);
  }, []);

  const handleUpdateSettings = useCallback((newSettings: PlannerSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  }, []);

  // Reload everything (used after import or reset)
  const handleReloadAllData = () => {
    setSettings(loadSettings());
    setTasks(loadTasks(currentDateStr));
    setTimeBlocks(loadTimeBlocks(currentDateStr));
    setHabits(loadHabits(currentDateStr));
    setDailyLogs(loadDailyLogs(currentDateStr));
  };

  // Current day log helper
  const currentLog: DailyLog = dailyLogs[currentDateStr] || {
    date: currentDateStr,
    topPriorities: [],
    mood: 'good',
    energyLevel: 4,
    waterGlasses: 0,
    gratitude: '',
    dailyWins: '',
    notes: '',
    lastUpdated: new Date().toISOString(),
  };

  const updateCurrentLog = (log: DailyLog) => {
    handleUpdateDailyLogs({
      ...dailyLogs,
      [currentDateStr]: log,
    });
  };

  const updateTopPriorities = (newPriorities: string[]) => {
    updateCurrentLog({
      ...currentLog,
      topPriorities: newPriorities,
    });
  };

  const updateWaterGlasses = (count: number) => {
    updateCurrentLog({
      ...currentLog,
      waterGlasses: count,
    });
  };

  // Keyboard shortcut (⌘K or Ctrl+K for quick add)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsQuickAddOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleStartPomodoroForTask = (task: Task) => {
    setActivePomodoroTaskId(task.id);
    setIsFocusTimerOpen(true);
  };

  const handlePrint = () => {
    window.print();
  };

  // Template Loader
  const handleApplyTemplate = (type: 'workday' | 'study' | 'light' | 'weekend') => {
    if (type === 'workday') {
      const templateBlocks: TimeBlock[] = [
        { id: `tb-${Date.now()}-1`, date: currentDateStr, startTime: '08:00', endTime: '09:00', title: 'برنامه‌ریزی صبحگاهی و مرور اهداف', category: 'work', color: 'indigo', completed: false },
        { id: `tb-${Date.now()}-2`, date: currentDateStr, startTime: '09:00', endTime: '11:30', title: 'بلاک کار عمیق (Deep Work 1)', category: 'work', color: 'blue', completed: false },
        { id: `tb-${Date.now()}-3`, date: currentDateStr, startTime: '12:00', endTime: '13:30', title: 'ناهار، استراحت و قدم زدن', category: 'health', color: 'emerald', completed: false },
        { id: `tb-${Date.now()}-4`, date: currentDateStr, startTime: '14:00', endTime: '16:00', title: 'جلسات و پاسخ به ایمیل‌ها', category: 'work', color: 'cyan', completed: false },
        { id: `tb-${Date.now()}-5`, date: currentDateStr, startTime: '18:00', endTime: '19:00', title: 'ورزش روزانه', category: 'health', color: 'emerald', completed: false },
      ];
      handleUpdateTimeBlocks([...timeBlocks.filter(b => b.date !== currentDateStr), ...templateBlocks]);
      updateTopPriorities(['تکمیل بخش اصلی پروژه با تمرکز', 'جلسه هماهنگی تیم', '۳۰ دقیقه ورزش و استراحت']);
    } else if (type === 'study') {
      const templateBlocks: TimeBlock[] = [
        { id: `tb-${Date.now()}-1`, date: currentDateStr, startTime: '09:00', endTime: '11:00', title: 'مطالعه مبحث اصلی درس', category: 'study', color: 'purple', completed: false },
        { id: `tb-${Date.now()}-2`, date: currentDateStr, startTime: '11:30', endTime: '13:00', title: 'حل تست و تمرینات کاربردی', category: 'study', color: 'purple', completed: false },
        { id: `tb-${Date.now()}-3`, date: currentDateStr, startTime: '15:00', endTime: '17:00', title: 'خلاصه‌نویسی و یادداشت‌برداری', category: 'study', color: 'indigo', completed: false },
      ];
      handleUpdateTimeBlocks([...timeBlocks.filter(b => b.date !== currentDateStr), ...templateBlocks]);
      updateTopPriorities(['تسلط کامل بر فصل ۳', 'حل حداقل ۵۰ تست نمونه', 'خلاصه‌نویسی نکات کلیدی']);
    } else if (type === 'weekend') {
      const templateBlocks: TimeBlock[] = [
        { id: `tb-${Date.now()}-1`, date: currentDateStr, startTime: '09:00', endTime: '11:00', title: 'صبحانه مفصل و پیاده‌روی در طبیعت', category: 'health', color: 'emerald', completed: false },
        { id: `tb-${Date.now()}-2`, date: currentDateStr, startTime: '14:00', endTime: '17:00', title: 'گذراندن وقت با خانواده و دوستان', category: 'personal', color: 'amber', completed: false },
        { id: `tb-${Date.now()}-3`, date: currentDateStr, startTime: '20:00', endTime: '21:30', title: 'برنامه‌ریزی و آمادگی هفته جدید', category: 'work', color: 'indigo', completed: false },
      ];
      handleUpdateTimeBlocks([...timeBlocks.filter(b => b.date !== currentDateStr), ...templateBlocks]);
      updateTopPriorities(['استراحت کامل و دوری از تلفن', 'ورزش سبک و ریکاوری', 'مرور اهداف هفته آینده']);
    }
  };

  const activeTask = tasks.find((t) => t.id === activePomodoroTaskId);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col font-['Vazirmatn',sans-serif]">
      {/* Header Bar */}
      <Header
        currentDateStr={currentDateStr}
        onDateChange={setCurrentDateStr}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        onOpenFocusTimer={() => setIsFocusTimerOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onPrint={handlePrint}
        settings={settings}
        activePomodoroTaskTitle={activeTask?.title}
        isPomodoroRunning={isFocusTimerOpen}
      />

      {/* Main Desktop Canvas Area */}
      <main className="no-print flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {/* VIEW 1: DAY PLANNER (Dashboard View) */}
        {viewMode === 'day-planner' && (
          <div className="space-y-6">
            {/* Top Row: Must-Do 3 Priorities */}
            <TopPriorities
              priorities={currentLog.topPriorities}
              onUpdatePriorities={updateTopPriorities}
              showPersianNumbers={settings.showPersianNumbers}
              soundEnabled={settings.soundEnabled}
            />

            {/* 2-Column Desktop Grid: Left: Task List / Right: Time Schedule & Habits */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Tasks Column (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                <TaskList
                  tasks={tasks}
                  currentDateStr={currentDateStr}
                  onUpdateTasks={handleUpdateTasks}
                  onStartPomodoroForTask={handleStartPomodoroForTask}
                  settings={settings}
                />

                <DailyReflection
                  log={currentLog}
                  onUpdateLog={updateCurrentLog}
                  settings={settings}
                />
              </div>

              {/* Side Workbench Column (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                <TimelineSchedule
                  timeBlocks={timeBlocks}
                  tasks={tasks}
                  currentDateStr={currentDateStr}
                  isToday={currentDateStr === todayStr}
                  onUpdateTimeBlocks={handleUpdateTimeBlocks}
                  settings={settings}
                />

                <HabitsTracker
                  habits={habits}
                  currentDateStr={currentDateStr}
                  waterGlasses={currentLog.waterGlasses}
                  onUpdateWaterGlasses={updateWaterGlasses}
                  onUpdateHabits={handleUpdateHabits}
                  settings={settings}
                />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: TIME-SCHEDULE VIEW */}
        {viewMode === 'time-schedule' && (
          <div className="space-y-6">
            <TimelineSchedule
              timeBlocks={timeBlocks}
              tasks={tasks}
              currentDateStr={currentDateStr}
              isToday={currentDateStr === todayStr}
              onUpdateTimeBlocks={handleUpdateTimeBlocks}
              settings={settings}
            />
          </div>
        )}

        {/* VIEW 3: EISENHOWER MATRIX */}
        {viewMode === 'eisenhower' && (
          <div className="space-y-6">
            <EisenhowerMatrix
              tasks={tasks}
              currentDateStr={currentDateStr}
              onUpdateTasks={handleUpdateTasks}
              settings={settings}
            />
          </div>
        )}

        {/* VIEW 4: HABITS & FOCUS STATION */}
        {viewMode === 'habits-focus' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FocusPomodoro
              tasks={tasks}
              currentDateStr={currentDateStr}
              onUpdateTasks={handleUpdateTasks}
              selectedTaskId={activePomodoroTaskId}
              onSelectTask={setActivePomodoroTaskId}
              settings={settings}
            />

            <div className="space-y-6">
              <HabitsTracker
                habits={habits}
                currentDateStr={currentDateStr}
                waterGlasses={currentLog.waterGlasses}
                onUpdateWaterGlasses={updateWaterGlasses}
                onUpdateHabits={handleUpdateHabits}
                settings={settings}
              />
            </div>
          </div>
        )}

        {/* VIEW 5: ANALYTICS & WEEKLY OVERVIEW */}
        {viewMode === 'analytics' && (
          <div className="space-y-6">
            <DailySummaryStats
              tasks={tasks}
              timeBlocks={timeBlocks}
              habits={habits}
              currentDateStr={currentDateStr}
              waterGlasses={currentLog.waterGlasses}
              log={currentLog}
              settings={settings}
              onSelectDate={setCurrentDateStr}
            />
          </div>
        )}
      </main>

      {/* Floating Pomodoro Dialog / Popover when opened from Header */}
      {isFocusTimerOpen && (
        <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <FocusPomodoro
            tasks={tasks}
            currentDateStr={currentDateStr}
            onUpdateTasks={handleUpdateTasks}
            selectedTaskId={activePomodoroTaskId}
            onSelectTask={setActivePomodoroTaskId}
            settings={settings}
            onClose={() => setIsFocusTimerOpen(false)}
            isFloating={true}
          />
        </div>
      )}

      {/* Quick Add Modal (⌘K) */}
      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        currentDateStr={currentDateStr}
        onAddTask={(newTask) => handleUpdateTasks([newTask, ...tasks])}
        onAddTimeBlock={(newBlock) => handleUpdateTimeBlocks([...timeBlocks, newBlock])}
        onAddHabit={(newHabit) => handleUpdateHabits([...habits, newHabit])}
        onAddPriority={(priorityText) => {
          if (currentLog.topPriorities.length < 3) {
            updateTopPriorities([...currentLog.topPriorities, priorityText]);
          }
        }}
        onApplyTemplate={handleApplyTemplate}
        settings={settings}
      />

      {/* Settings and Backup Modal */}
      <SettingsAndBackupModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onReloadAllData={handleReloadAllData}
      />

      {/* Printable Sheet (hidden on screen, rendered on window.print()) */}
      <PrintDailySheet
        currentDateStr={currentDateStr}
        tasks={tasks}
        timeBlocks={timeBlocks}
        habits={habits}
        log={currentLog}
        settings={settings}
      />
    </div>
  );
}
