import { useState, useEffect } from 'react';
import { Habit } from '../lib/db';
import { getIconComponent, COMMON_ICONS, PRESET_COLORS } from '../lib/icons';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';

interface HabitFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Habit;
  onSave: (habit: Habit) => void;
  onDelete?: (id: string) => void;
}

export function HabitForm({ open, onOpenChange, initialData, onSave, onDelete }: HabitFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'good' | 'bad'>('good');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[12]);
  const [icon, setIcon] = useState('Star');
  const [iconSearch, setIconSearch] = useState('');

  useEffect(() => {
    if (open) {
      if (initialData) {
        setName(initialData.name);
        setDescription(initialData.description || '');
        setType(initialData.type);
        setCategory(initialData.category);
        setColor(initialData.color);
        setIcon(initialData.icon);
      } else {
        setName('');
        setDescription('');
        setType('good');
        setCategory('');
        setColor(PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)]);
        setIcon('Star');
      }
      setIconSearch('');
    }
  }, [open, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: initialData?.id || crypto.randomUUID(),
      name,
      description,
      type,
      category: category || 'General',
      color,
      icon,
      order: initialData?.order ?? Date.now(),
      createdAt: initialData?.createdAt || new Date().toISOString()
    });
    onOpenChange(false);
  };

  const filteredIcons = COMMON_ICONS.filter(i => i.toLowerCase().includes(iconSearch.toLowerCase()));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto glass-panel p-0 border-0 bg-background/80">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {initialData ? 'Edit Habit' : 'New Habit'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Name</label>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Read 10 pages"
                className="w-full px-4 py-3 rounded-xl bg-white/10 dark:bg-black/20 border border-white/20 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                autoFocus
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setType('good')}
                className={`flex-1 py-3 rounded-xl border transition-all ${type === 'good' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-700 dark:text-emerald-400 font-medium' : 'bg-transparent border-white/10 text-muted-foreground'}`}
              >
                Build
              </button>
              <button
                type="button"
                onClick={() => setType('bad')}
                className={`flex-1 py-3 rounded-xl border transition-all ${type === 'bad' ? 'bg-rose-500/20 border-rose-500/50 text-rose-700 dark:text-rose-400 font-medium' : 'bg-transparent border-white/10 text-muted-foreground'}`}
              >
                Quit
              </button>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Icon</label>
              <div className="glass-card p-4 rounded-xl flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-lg" style={{ backgroundColor: color }}>
                    {(() => {
                      const IconComp = getIconComponent(icon);
                      return <IconComp className="w-6 h-6 text-white" />;
                    })()}
                  </div>
                  <input 
                    type="text" 
                    value={iconSearch}
                    onChange={e => setIconSearch(e.target.value)}
                    placeholder="Search icons..."
                    className="flex-1 bg-transparent border-b border-white/10 focus:border-primary outline-none py-1"
                  />
                </div>
                <div className="h-32 overflow-y-auto grid grid-cols-6 gap-2 pr-2 custom-scrollbar">
                  {filteredIcons.map(iconName => {
                    const IconComp = getIconComponent(iconName);
                    return (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setIcon(iconName)}
                        className={`aspect-square rounded-lg flex items-center justify-center transition-all ${icon === iconName ? 'bg-primary/20 text-primary scale-110' : 'hover:bg-white/10 text-muted-foreground hover:text-foreground'}`}
                      >
                        <IconComp className="w-5 h-5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Color</label>
              <div className="flex flex-wrap gap-3">
                {PRESET_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full transition-transform ${c === color ? 'scale-125 ring-2 ring-offset-2 ring-offset-background ring-primary' : 'hover:scale-110'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Category (optional)</label>
              <input 
                type="text" 
                value={category}
                onChange={e => setCategory(e.target.value)}
                placeholder="e.g. Health, Work"
                className="w-full px-4 py-2 rounded-xl bg-white/10 dark:bg-black/20 border border-white/20 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1 block">Description (optional)</label>
              <textarea 
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={2}
                className="w-full px-4 py-2 rounded-xl bg-white/10 dark:bg-black/20 border border-white/20 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            {initialData && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(initialData.id)}
                className="mr-auto px-4 py-2 rounded-xl text-destructive hover:bg-destructive/10 font-medium transition-colors"
              >
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-xl hover:bg-white/10 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-6 py-2 rounded-xl bg-primary text-primary-foreground font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              Save Habit
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}