import { NewsItem, ScheduleItem, TodoItem, AppState } from '@/types';

const STORAGE_KEY = 'message_everything_data';

// Initialize default state
const defaultState: AppState = {
  news: [],
  schedules: [],
  todos: [],
};

// Get all data from localStorage
export function getData(): AppState {
  if (typeof window === 'undefined') return defaultState;

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : defaultState;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return defaultState;
  }
}

// Save all data to localStorage
export function saveData(data: AppState): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

// News operations
export function addNews(item: Omit<NewsItem, 'id' | 'createdAt'>): NewsItem {
  const data = getData();
  const newItem: NewsItem = {
    ...item,
    id: `news_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  data.news.push(newItem);
  saveData(data);
  return newItem;
}

export function updateNews(id: string, updates: Partial<NewsItem>): void {
  const data = getData();
  const index = data.news.findIndex(item => item.id === id);
  if (index !== -1) {
    data.news[index] = { ...data.news[index], ...updates };
    saveData(data);
  }
}

export function deleteNews(id: string): void {
  const data = getData();
  data.news = data.news.filter(item => item.id !== id);
  saveData(data);
}

// Schedule operations
export function addSchedule(item: Omit<ScheduleItem, 'id' | 'createdAt'>): ScheduleItem {
  const data = getData();
  const newItem: ScheduleItem = {
    ...item,
    id: `schedule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  data.schedules.push(newItem);
  saveData(data);
  return newItem;
}

export function updateSchedule(id: string, updates: Partial<ScheduleItem>): void {
  const data = getData();
  const index = data.schedules.findIndex(item => item.id === id);
  if (index !== -1) {
    data.schedules[index] = { ...data.schedules[index], ...updates };
    saveData(data);
  }
}

export function deleteSchedule(id: string): void {
  const data = getData();
  data.schedules = data.schedules.filter(item => item.id !== id);
  saveData(data);
}

// Todo operations
export function addTodo(item: Omit<TodoItem, 'id' | 'createdAt'>): TodoItem {
  const data = getData();
  const newItem: TodoItem = {
    ...item,
    id: `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  data.todos.push(newItem);
  saveData(data);
  return newItem;
}

export function updateTodo(id: string, updates: Partial<TodoItem>): void {
  const data = getData();
  const index = data.todos.findIndex(item => item.id === id);
  if (index !== -1) {
    data.todos[index] = { ...data.todos[index], ...updates };
    saveData(data);
  }
}

export function deleteTodo(id: string): void {
  const data = getData();
  data.todos = data.todos.filter(item => item.id !== id);
  saveData(data);
}
