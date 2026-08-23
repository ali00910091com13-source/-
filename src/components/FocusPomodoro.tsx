import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  CloudRain,
  Coffee,
  Trees,
  Flame,
  Radio,
  Clock,
  Check
} from 'lucide-react';
import { Task, AmbientSoundType, PlannerSettings } from '../types';
import { toPersianDigits } from '../utils/persianDate';
import { playChime, startAmbientSound, stopAmbientSound, setAmbientVolume } from '../utils/soundSynthesizer';
import confetti from 'canvas-confetti';

interface FocusPomodoroProps {
  tasks: Task[];
  currentDateStr: string;
  onUpdateTasks: (tasks: Task[]) => void;
  selectedTaskId?: string;
  onSelectTask: (taskId: string) => void;
  settings: PlannerSettings;
  onClose?: () => void;
  isFloating?: boolean;
}

type PomodoroMode = 'work' | 'shortBreak' | 'longBreak';

export const FocusPomodoro: React.FC<FocusPomodoroProps> = ({
  tasks,
  currentDateStr,
  onUpdateTasks,
  selectedTaskId,
  onSelectTask,
  settings,
  onClose,
  isFloating = false,
}) => {
  const [mode, setMode] = useState<PomodoroMode>('work');
  const [timeLeft, setTimeLeft] = useState(settings.pomodoroWorkMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [ambientSound, setAmbientSound] = useState<AmbientSoundType>('none');
  const [volume, setVolume] = useState(0.5);
  const [completedSessionsToday, setCompletedSessionsToday] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const dayTasks = tasks.filter((t) => t.date === currentDateStr && !t.completed);
  const activeTask = tasks.find((t) => t.id === selectedTaskId);

  // Mode durations in seconds
  const getDurationForMode = (m: PomodoroMode) => {
    switch (m) {
      case 'work':
        return settings.pomodoroWorkMinutes * 60;
      case 'shortBreak':
        return settings.pomodoroBreakMinutes * 60;
      case 'longBreak':
        return settings.pomodoroLongBreakMinutes * 60;
    }
  };

  const switchMode = (newMode: PomodoroMode) => {
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(getDurationForMode(newMode));
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, selectedTaskId]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (settings.soundEnabled) playChime('complete');

    if (mode === 'work') {
      setCompletedSessionsToday((prev) => prev + 1);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });

      // Update task pomodoros if a task was assigned
      if (selectedTaskId) {
        const updated = tasks.map((t) => {
          if (t.id === selectedTaskId) {
            const nextDone = (t.pomodorosDone || 0) + 1;
            return { ...t, pomodorosDone: nextDone };
          }
          return t;
        });
        onUpdateTasks(updated);
      }

      // Auto propose short break
      setMode('shortBreak');
      setTimeLeft(settings.pomodoroBreakMinutes * 60);
    } else {
      // Break is over
      setMode('work');
      setTimeLeft(settings.pomodoroWorkMinutes * 60);
    }
  };

  const toggleTimer = () => {
    if (!isRunning) {
      if (settings.soundEnabled) playChime('start');
      if (ambientSound !== 'none') {
        startAmbientSound(ambientSound, volume);
      }
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(getDurationForMode(mode));
  };

  const handleAmbientChange = (type: AmbientSoundType) => {
    setAmbientSound(type);
    if (type === 'none') {
      stopAmbientSound();
    } else {
      startAmbientSound(type, volume);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    setAmbientVolume(newVol);
  };

  // Minutes and seconds calculation
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeString = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const totalDuration = getDurationForMode(mode);
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;

  const ambientOptions: { type: AmbientSoundType; label: string; icon: React.ReactNode }[] = [
    { type: 'none', label: 'بی‌صدا', icon: <VolumeX className="w-4 h-4" /> },
    { type: 'rain', label: 'باران', icon: <CloudRain className="w-4 h-4" /> },
    { type: 'cafe', label: 'کافه', icon: <Coffee className="w-4 h-4" /> },
    { type: 'forest', label: 'طبیعت', icon: <Trees className="w-4 h-4" /> },
    { type: 'campfire', label: 'شومینه', icon: <Flame className="w-4 h-4" /> },
    { type: 'whitenoise', label: 'نویز سفید', icon: <Radio className="w-4 h-4" /> },
  ];

  return (
    <div className={`bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-6 ${isFloating ? 'max-w-md w-full' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">
              ایستگاه تمرکز و پومودورو
            </h3>
            <p className="text-xs text-gray-500 font-medium">
              مدیریت فواصل تمرکز و استراحت مغزی
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-xs px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer"
          >
            بستن
          </button>
        )}
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center justify-center gap-2 bg-gray-100 p-1.5 rounded-2xl border border-gray-200">
        <button
          onClick={() => switchMode('work')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            mode === 'work'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          تمرکز عمیق ({settings.showPersianNumbers ? toPersianDigits(settings.pomodoroWorkMinutes) : settings.pomodoroWorkMinutes}د)
        </button>
        <button
          onClick={() => switchMode('shortBreak')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            mode === 'shortBreak'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          استراحت کوتاه ({settings.showPersianNumbers ? toPersianDigits(settings.pomodoroBreakMinutes) : settings.pomodoroBreakMinutes}د)
        </button>
        <button
          onClick={() => switchMode('longBreak')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            mode === 'longBreak'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          استراحت طولانی ({settings.showPersianNumbers ? toPersianDigits(settings.pomodoroLongBreakMinutes) : settings.pomodoroLongBreakMinutes}د)
        </button>
      </div>

      {/* Circular Progress & Display */}
      <div className="flex flex-col items-center justify-center relative py-4">
        {/* Glow effect */}
        <div
          className={`absolute w-56 h-56 rounded-full blur-3xl opacity-10 pointer-events-none transition-all duration-700 ${
            mode === 'work' ? 'bg-rose-500' : mode === 'shortBreak' ? 'bg-emerald-500' : 'bg-blue-500'
          }`}
        />

        {/* Big Digital Clock Display */}
        <div className="text-6xl sm:text-7xl font-mono font-extrabold text-gray-900 tracking-widest mb-2">
          {settings.showPersianNumbers ? toPersianDigits(timeString) : timeString}
        </div>

        {/* Linked Task Indicator */}
        {activeTask ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
            <Sparkles className="w-3.5 h-3.5 text-rose-600" />
            <span className="font-semibold truncate max-w-xs">{activeTask.title}</span>
          </div>
        ) : (
          <div className="text-xs text-gray-400">
            بدون وظیفه متصل (تمرکز آزاد)
          </div>
        )}
      </div>

      {/* Controls: Play / Pause / Reset */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={resetTimer}
          className="p-3 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition cursor-pointer"
          title="بازنشانی تایمر"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          id="pomodoro-toggle-btn"
          onClick={toggleTimer}
          className={`px-8 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2.5 transition active:scale-95 shadow-xs cursor-pointer ${
            isRunning
              ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
              : mode === 'work'
              ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5 fill-current" />
              <span>توقف موقت</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>شروع تمرکز</span>
            </>
          )}
        </button>
      </div>

      {/* Task Selector Dropdown */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          تمرکز روی وظیفه مشخص:
        </label>
        <select
          value={selectedTaskId || ''}
          onChange={(e) => onSelectTask(e.target.value)}
          className="w-full bg-white border border-gray-300 rounded-xl p-2.5 text-xs text-gray-800 focus:outline-none focus:border-blue-500"
        >
          <option value="">-- بدون تسک اختصاصی (تمرکز آزاد) --</option>
          {dayTasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} ({t.pomodorosDone}/{t.pomodorosTarget} پومودورو)
            </option>
          ))}
        </select>
      </div>

      {/* Offline Ambient Sound Player */}
      <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-gray-800 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-blue-600" />
            صداهای آرامش‌بخش و تمرکز (آفلاین)
          </span>
          <span className="text-[11px] text-gray-500">سنتز صدای طبیعی</span>
        </div>

        {/* Ambient Sound Badges */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {ambientOptions.map((opt) => {
            const isActive = ambientSound === opt.type;
            return (
              <button
                key={opt.type}
                onClick={() => handleAmbientChange(opt.type)}
                className={`py-2 px-2 rounded-xl text-xs flex flex-col items-center gap-1 border transition cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 border-blue-300 text-blue-800 font-bold shadow-2xs'
                    : 'bg-white border-gray-200 text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                {opt.icon}
                <span className="text-[10px]">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Volume Slider if sound is playing */}
        {ambientSound !== 'none' && (
          <div className="flex items-center gap-3 pt-2">
            <span className="text-[11px] text-gray-600 font-medium">ولوم:</span>
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="flex-1 accent-blue-600 h-1.5 bg-gray-200 rounded-lg cursor-pointer"
            />
            <span className="text-[10px] text-gray-600 font-mono">
              {Math.round(volume * 100)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
