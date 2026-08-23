import React, { useState } from 'react';
import { Target, CheckCircle2, Circle, Edit3, Plus, Trash2, Check } from 'lucide-react';
import { toPersianDigits } from '../utils/persianDate';
import { playChime } from '../utils/soundSynthesizer';
import confetti from 'canvas-confetti';

interface TopPrioritiesProps {
  priorities: string[];
  onUpdatePriorities: (newPriorities: string[]) => void;
  showPersianNumbers: boolean;
  soundEnabled: boolean;
}

export const TopPriorities: React.FC<TopPrioritiesProps> = ({
  priorities,
  onUpdatePriorities,
  showPersianNumbers,
  soundEnabled,
}) => {
  const [completedIndices, setCompletedIndices] = useState<number[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newPriorityText, setNewPriorityText] = useState('');

  const toggleCompleted = (idx: number) => {
    if (completedIndices.includes(idx)) {
      setCompletedIndices(completedIndices.filter((i) => i !== idx));
    } else {
      const next = [...completedIndices, idx];
      setCompletedIndices(next);
      if (soundEnabled) playChime('complete');
      if (next.length === priorities.length && priorities.length > 0) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      }
    }
  };

  const handleStartEdit = (idx: number) => {
    setEditingIndex(idx);
    setEditText(priorities[idx] || '');
  };

  const handleSaveEdit = (idx: number) => {
    if (!editText.trim()) {
      handleDeletePriority(idx);
      return;
    }
    const updated = [...priorities];
    updated[idx] = editText.trim();
    onUpdatePriorities(updated);
    setEditingIndex(null);
  };

  const handleDeletePriority = (idx: number) => {
    const updated = priorities.filter((_, i) => i !== idx);
    onUpdatePriorities(updated);
    setCompletedIndices(completedIndices.filter((i) => i !== idx).map((i) => (i > idx ? i - 1 : i)));
    setEditingIndex(null);
  };

  const handleAddPriority = () => {
    if (!newPriorityText.trim()) return;
    if (priorities.length >= 3) return;
    onUpdatePriorities([...priorities, newPriorityText.trim()]);
    setNewPriorityText('');
    setIsAdding(false);
  };

  return (
    <div className="bg-white border border-amber-200/90 rounded-2xl p-4 sm:p-5 shadow-xs relative overflow-hidden">
      {/* Glow highlight */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-2xs">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              ۳ اولویت اصلی و حیاتی امروز
            </h2>
            <p className="text-xs text-gray-500 font-medium">
              مهم‌ترین دستاوردهایی که امروز تحت هر شرایطی باید انجام شوند
            </p>
          </div>
        </div>

        {priorities.length < 3 && !isAdding && (
          <button
            id="add-priority-btn"
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-200 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>افزودن اولویت</span>
          </button>
        )}
      </div>

      {/* Priority Items List */}
      <div className="space-y-2 relative z-10">
        {priorities.map((item, idx) => {
          const isDone = completedIndices.includes(idx);
          const isEditing = editingIndex === idx;

          return (
            <div
              key={idx}
              className={`group flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                isDone
                  ? 'bg-amber-50/30 border-amber-200/60 text-gray-400'
                  : 'bg-white border-gray-200 hover:border-amber-300 text-gray-900 shadow-2xs'
              }`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <button
                  id={`priority-check-${idx}`}
                  onClick={() => toggleCompleted(idx)}
                  className="text-amber-500 hover:text-amber-600 transition shrink-0 cursor-pointer"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                  ) : (
                    <Circle className="w-5 h-5 text-amber-400 group-hover:text-amber-600" />
                  )}
                </button>

                <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center shrink-0 border border-amber-200">
                  {showPersianNumbers ? toPersianDigits(idx + 1) : idx + 1}
                </div>

                {isEditing ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(idx)}
                      autoFocus
                      className="w-full bg-gray-50 border border-amber-400 rounded-lg px-2.5 py-1 text-sm text-gray-900 focus:outline-none focus:bg-white focus:ring-1 focus:ring-amber-500"
                    />
                    <button
                      onClick={() => handleSaveEdit(idx)}
                      className="p-1 rounded bg-amber-500 text-white hover:bg-amber-600 cursor-pointer"
                      title="ذخیره"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span
                    onClick={() => toggleCompleted(idx)}
                    className={`text-sm font-medium cursor-pointer truncate ${
                      isDone ? 'line-through text-gray-400' : 'text-gray-800'
                    }`}
                  >
                    {item}
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              {!isEditing && (
                <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition">
                  <button
                    onClick={() => handleStartEdit(idx)}
                    className="p-1.5 text-gray-400 hover:text-amber-600 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                    title="ویرایش"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeletePriority(idx)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Adding state form */}
        {isAdding && (
          <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200 shadow-2xs">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="عنوان اولویت اصلی امروز را بنویسید..."
                value={newPriorityText}
                onChange={(e) => setNewPriorityText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPriority()}
                autoFocus
                className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={handleAddPriority}
                className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition cursor-pointer shadow-xs"
              >
                ثبت
              </button>
              <button
                onClick={() => setIsAdding(false)}
                className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs transition cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </div>
        )}

        {priorities.length === 0 && !isAdding && (
          <div className="text-center py-4 border border-dashed border-amber-200 rounded-xl bg-amber-50/30">
            <p className="text-xs text-amber-800 font-medium mb-2">
              هنوز اولویتی برای امروز تعیین نکرده‌اید.
            </p>
            <button
              onClick={() => setIsAdding(true)}
              className="text-xs font-bold text-amber-700 hover:underline cursor-pointer"
            >
              + ثبت اولین اولویت حیاتی روز
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
