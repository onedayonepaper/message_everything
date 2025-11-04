export interface NewsItem {
  id: string;
  title: string;
  content: string;
  source: string;
  url?: string;
  publishedAt: string;
  category: 'AI' | 'ML' | 'LLM' | 'Research' | 'Industry' | 'Other';
  tags: string[];
  createdAt: string;
}

export interface ScheduleItem {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location?: string;
  attendees?: string[];
  isAllDay: boolean;
  reminder?: number; // minutes before
  createdAt: string;
}

export interface TodoItem {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  dueDate?: string;
  tags: string[];
  createdAt: string;
  completedAt?: string;
}

export type DataType = 'news' | 'schedule' | 'todo';

export interface AppState {
  news: NewsItem[];
  schedules: ScheduleItem[];
  todos: TodoItem[];
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

export interface NewsApiResponse extends ApiResponse {
  count?: number;
  items?: Omit<NewsItem, 'id' | 'createdAt'>[];
}

export interface ScheduleApiResponse extends ApiResponse {
  schedules?: ScheduleItem[];
}

export interface TodoApiResponse extends ApiResponse {
  todos?: TodoItem[];
}

export interface DiscordSendResponse extends ApiResponse {
  count?: number;
  scheduleCount?: number;
  todoCount?: number;
}
