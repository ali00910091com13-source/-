import React, { useState } from 'react';
import {
  Settings,
  Download,
  Upload,
  RotateCcw,
  Volume2,
  X,
  Check,
  AlertTriangle,
  HardDrive,
  Clock,
  Sparkles
} from 'lucide-react';
import { PlannerSettings } from '../types';
import { exportAllData, importAllData } from '../utils/storage';
import { playChime } from '../utils/soundSynthesizer';

interface SettingsAndBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: PlannerSettings;
  onUpdateSettings: (settings: PlannerSettings) => void;
  onReloadAllData: () => void;
}

export const SettingsAndBackupModal: React.FC<SettingsAndBackupModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onReloadAllData,
}) => {
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    const json = exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    if (settings.soundEnabled) playChime('complete');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importAllData(content);
        if (success) {
          setImportStatus('اطلاعات با موفقیت بازیابی شد!');
          onReloadAllData();
          if (settings.soundEnabled) playChime('complete');
          setTimeout(() => setImportStatus(null), 3000);
        } else {
          setImportStatus('خطا در خواندن فایل پشتیبان.');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    localStorage.clear();
    onReloadAllData();
    setShowResetConfirm(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">تنظیمات و پشتیبان‌گیری دسکتاپ</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6 overflow-y-auto flex-1">
          {/* Section 1: Appearance & Locale */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              تنظیمات نمایش و تقویم
            </h4>

            <div className="bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-800">نمایش ارقام فارسی (۱۲۳۴)</div>
                  <div className="text-[11px] text-gray-500">تبدیل تمام اعداد تقویم و تایمر به اعداد فارسی</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showPersianNumbers}
                  onChange={(e) => onUpdateSettings({ ...settings, showPersianNumbers: e.target.checked })}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                <div>
                  <div className="font-bold text-gray-800">افکت‌های صوتی و زنگ اعلان</div>
                  <div className="text-[11px] text-gray-500">پخش زنگ پایان پومودورو و صدای انجام تسک‌ها</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => onUpdateSettings({ ...settings, soundEnabled: e.target.checked })}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Pomodoro Timer Durations */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-rose-600" />
              تنظیمات تایمر پومودورو (دقیقه)
            </h4>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <label className="block text-gray-600 mb-1 font-semibold">تمرکز کاری</label>
                <input
                  type="number"
                  min="5"
                  max="90"
                  value={settings.pomodoroWorkMinutes}
                  onChange={(e) => onUpdateSettings({ ...settings, pomodoroWorkMinutes: parseInt(e.target.value) || 25 })}
                  className="w-full bg-white border border-gray-300 rounded-lg p-1.5 text-center text-gray-900 font-bold"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <label className="block text-gray-600 mb-1 font-semibold">استراحت کوتاه</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={settings.pomodoroBreakMinutes}
                  onChange={(e) => onUpdateSettings({ ...settings, pomodoroBreakMinutes: parseInt(e.target.value) || 5 })}
                  className="w-full bg-white border border-gray-300 rounded-lg p-1.5 text-center text-gray-900 font-bold"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <label className="block text-gray-600 mb-1 font-semibold">استراحت بلند</label>
                <input
                  type="number"
                  min="5"
                  max="60"
                  value={settings.pomodoroLongBreakMinutes}
                  onChange={(e) => onUpdateSettings({ ...settings, pomodoroLongBreakMinutes: parseInt(e.target.value) || 15 })}
                  className="w-full bg-white border border-gray-300 rounded-lg p-1.5 text-center text-gray-900 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Data Export & Import */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-blue-600" />
              مدیریت و پشتیبان‌گیری فایل‌ها (JSON Backup)
            </h4>

            {importStatus && (
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 text-center font-bold">
                {importStatus}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExport}
                className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 hover:border-blue-500 hover:bg-blue-50/40 transition flex flex-col items-center justify-center gap-1.5 text-xs text-gray-800 cursor-pointer shadow-2xs"
              >
                <Download className="w-5 h-5 text-blue-600" />
                <span className="font-bold">دانلود فایل پشتیبان</span>
                <span className="text-[10px] text-gray-500">ذخیره آفلاین روی کامپیوتر</span>
              </button>

              <label className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition flex flex-col items-center justify-center gap-1.5 text-xs text-gray-800 cursor-pointer shadow-2xs">
                <Upload className="w-5 h-5 text-emerald-600" />
                <span className="font-bold">بازیابی اطلاعات</span>
                <span className="text-[10px] text-gray-500">آپلود فایل JSON</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Danger zone: Reset */}
          <div className="pt-2 border-t border-gray-200">
            {showResetConfirm ? (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <p className="text-xs text-rose-800 font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  آیا از حذف کامل اطلاعات و شروع مجدد مطمئن هستید؟
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3 py-1.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs cursor-pointer font-medium"
                  >
                    انصراف
                  </button>
                  <button
                    onClick={handleResetData}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer shadow-xs"
                  >
                    بله، پاکسازی کامل
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="text-xs text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1 cursor-pointer font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>بازنشانی به تنظیمات و دیتای اولیه کارخانه</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
