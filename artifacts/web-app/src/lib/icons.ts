import * as Icons from 'lucide-react';
import { LucideIcon } from 'lucide-react';
import { Habit } from '../lib/db';

export function getIconComponent(iconName: string): LucideIcon {
  const Icon = (Icons as any)[iconName] || Icons.HelpCircle;
  return Icon;
}

export const COMMON_ICONS = [
  'Dumbbell', 'Apple', 'Book', 'Moon', 'Droplets', 'Heart', 'Flame', 'Zap',
  'Coffee', 'Music', 'Bike', 'Brain', 'Star', 'Sun', 'Wind', 'Leaf',
  'Activity', 'AlarmClock', 'Bed', 'Bell', 'Briefcase', 'Camera', 'Car', 'CheckSquare',
  'Cloud', 'Code', 'Compass', 'Crosshair', 'DollarSign', 'Edit2', 'Eye', 'Feather',
  'Flag', 'Gamepad2', 'Gift', 'Globe', 'Headphones', 'Image', 'Key', 'Layers',
  'Mail', 'Map', 'MessageCircle', 'Mic', 'Monitor', 'Navigation', 'Package', 'PenTool',
  'Phone', 'Play', 'Radio', 'Scissors', 'Shield', 'ShoppingBag', 'Smile', 'Speaker',
  'Target', 'Terminal', 'ThumbsUp', 'Trash2', 'TrendingUp', 'Truck', 'Tv', 'Umbrella',
  'User', 'Video', 'Watch', 'Wifi'
];

export const PRESET_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#84cc16', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
  '#f43f5e'
];
