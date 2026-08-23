import { Task, TimeBlock, Habit, DailyLog, PlannerSettings } from '../types';
import { DEFAULT_SETTINGS, getInitialTasks, getInitialTimeBlocks, getInitialHabits, getInitialDailyLog } from './initialData';
import { formatISODate } from './persianDate';

const STORAGE_KEYS = {
  TASKS: 'daily_planner_tasks_v1',
  TIMEBLOCKS: 'daily_planner_timeblocks_v1',
  HABITS: 'daily_planner_habits_v1',
  DAILY_LOGS: 'daily_planner_logs_v1',
  SETTINGS: 'daily_planner_settings_v1',
};

export function loadSettings(): PlannerSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load settings', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: PlannerSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function loadTasks(todayStr: string): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (raw) {
      const parsed: Task[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to load tasks', e);
  }
  const initial = getInitialTasks(todayStr);
  saveTasks(initial);
  return initial;
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks', e);
  }
}

export function loadTimeBlocks(todayStr: string): TimeBlock[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TIMEBLOCKS);
    if (raw) {
      const parsed: TimeBlock[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to load timeblocks', e);
  }
  const initial = getInitialTimeBlocks(todayStr);
  saveTimeBlocks(initial);
  return initial;
}

export function saveTimeBlocks(blocks: TimeBlock[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TIMEBLOCKS, JSON.stringify(blocks));
  } catch (e) {
    console.error('Failed to save timeblocks', e);
  }
}

export function loadHabits(todayStr: string): Habit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HABITS);
    if (raw) {
      const parsed: Habit[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to load habits', e);
  }
  const initial = getInitialHabits(todayStr);
  saveHabits(initial);
  return initial;
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
  } catch (e) {
    console.error('Failed to save habits', e);
  }
}

export function loadDailyLogs(todayStr: string): Record<string, DailyLog> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DAILY_LOGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (e) {
    console.error('Failed to load daily logs', e);
  }
  const initial = { [todayStr]: getInitialDailyLog(todayStr) };
  saveDailyLogs(initial);
  return initial;
}

export function saveDailyLogs(logs: Record<string, DailyLog>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save daily logs', e);
  }
}

export function exportAllData(): string {
  const data = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    tasks: localStorage.getItem(STORAGE_KEYS.TASKS) ? JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)!) : [],
    timeblocks: localStorage.getItem(STORAGE_KEYS.TIMEBLOCKS) ? JSON.parse(localStorage.getItem(STORAGE_KEYS.TIMEBLOCKS)!) : [],
    habits: localStorage.getItem(STORAGE_KEYS.HABITS) ? JSON.parse(localStorage.getItem(STORAGE_KEYS.HABITS)!) : [],
    dailyLogs: localStorage.getItem(STORAGE_KEYS.DAILY_LOGS) ? JSON.parse(localStorage.getItem(STORAGE_KEYS.DAILY_LOGS)!) : {},
    settings: localStorage.getItem(STORAGE_KEYS.SETTINGS) ? JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)!) : {},
  };
  return JSON.stringify(data, null, 2);
}

export function importAllData(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    if (data.tasks) localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(data.tasks));
    if (data.timeblocks) localStorage.setItem(STORAGE_KEYS.TIMEBLOCKS, JSON.stringify(data.timeblocks));
    if (data.habits) localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(data.habits));
    if (data.dailyLogs) localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(data.dailyLogs));
    if (data.settings) localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
    return true;
  } catch (e) {
    console.error('Failed to import data', e);
    return false;
  }
}
