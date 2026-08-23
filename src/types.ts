export type TaskPriority = 'urgent-important' | 'important' | 'urgent' | 'low';

export type TaskCategory = 'work' | 'personal' | 'study' | 'health' | 'finance' | 'creative' | 'other';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  time?: string; // e.g. "09:30"
  durationMinutes?: number; // e.g. 45
  completed: boolean;
  date: string; // YYYY-MM-DD
  subtasks: SubTask[];
  pomodorosTarget: number;
  pomodorosDone: number;
  tags?: string[];
  createdAt: string;
}

export interface TimeBlock {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // "08:00"
  endTime: string; // "09:30"
  title: string;
  category: TaskCategory;
  color?: string;
  completed?: boolean;
  taskId?: string;
  note?: string;
}

export interface Habit {
  id: string;
  title: string;
  icon: string;
  category: TaskCategory;
  targetPerDay: number;
  completedDates: Record<string, number>; // date -> count completed
  color: string;
}

export type MoodType = 'great' | 'good' | 'neutral' | 'tired' | 'stressed';

export interface DailyLog {
  date: string; // YYYY-MM-DD
  topPriorities: string[]; // Up to 3 priority strings
  mood?: MoodType;
  energyLevel?: number; // 1 to 5
  waterGlasses: number; // 0 to 12
  gratitude: string;
  dailyWins: string;
  notes: string;
  lastUpdated: string;
}

export type ViewMode = 'day-planner' | 'time-schedule' | 'eisenhower' | 'habits-focus' | 'analytics';

export type AmbientSoundType = 'none' | 'rain' | 'cafe' | 'forest' | 'campfire' | 'whitenoise';

export interface PlannerSettings {
  language: 'fa' | 'en';
  showPersianNumbers: boolean;
  soundEnabled: boolean;
  pomodoroWorkMinutes: number;
  pomodoroBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
  waterGoalGlasses: number;
  autoSwitchToNextDayAtMidnight: boolean;
}
