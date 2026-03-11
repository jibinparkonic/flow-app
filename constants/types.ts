export interface RoutineItem {
  id: string; title: string; time: string; emoji: string; createdAt: number;
}
export interface Note {
  id: string; title: string; body: string; color: string; createdAt: number; updatedAt: number;
}
export type Priority = 'low' | 'medium' | 'high';
export interface Reminder {
  id: string; title: string; date: string; time: string; priority: Priority; done: boolean; createdAt: number;
}
export interface TodoTask { id: string; text: string; done: boolean; }
export interface TodoList {
  id: string; name: string; emoji: string; tasks: TodoTask[]; createdAt: number;
}
export const STORAGE_KEYS = {
  ROUTINE_ITEMS: 'flow_routine_items',
  ROUTINE_PROGRESS: 'flow_routine_progress',
  NOTES: 'flow_notes',
  REMINDERS: 'flow_reminders',
  TODO_LISTS: 'flow_todo_lists',
  THEME: 'flow_theme',
  ONBOARDING_DONE: 'flow_onboarding_done',
} as const;
