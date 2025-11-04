'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { ScheduleItem, TodoItem } from '@/types';

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

export default function CalendarView() {
  const [date, setDate] = useState<Value>(new Date());
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [selectedDateSchedules, setSelectedDateSchedules] = useState<ScheduleItem[]>([]);
  const [selectedDateTodos, setSelectedDateTodos] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  // Load schedules and todos
  useEffect(() => {
    loadSchedules();
    loadTodos();
  }, []);

  // Update selected date items when date or data changes
  useEffect(() => {
    if (date instanceof Date) {
      filterItemsForDate(date);
    }
  }, [date, schedules, todos]);

  const loadSchedules = useCallback(async () => {
    try {
      const response = await fetch('/api/schedules');
      const data = await response.json();
      if (data.success) {
        setSchedules(data.schedules);
      }
    } catch (err) {
      console.error('Error loading schedules:', err);
    }
  }, []);

  const loadTodos = useCallback(async () => {
    try {
      const response = await fetch('/api/todos');
      const data = await response.json();
      if (data.success) {
        setTodos(data.todos);
      }
    } catch (err) {
      console.error('Error loading todos:', err);
    }
  }, []);

  const filterItemsForDate = useCallback((selectedDate: Date) => {
    const dateStr = selectedDate.toISOString().split('T')[0];

    // Filter schedules for selected date
    const daySchedules = schedules.filter(schedule => {
      const scheduleDate = new Date(schedule.startTime).toISOString().split('T')[0];
      return scheduleDate === dateStr;
    });

    // Filter todos for selected date
    const dayTodos = todos.filter(todo => {
      if (!todo.dueDate) return false;
      const todoDate = new Date(todo.dueDate).toISOString().split('T')[0];
      return todoDate === dateStr;
    });

    setSelectedDateSchedules(daySchedules);
    setSelectedDateTodos(dayTodos);
  }, [schedules, todos]);

  // Check if a date has events (memoized)
  const hasEvents = useCallback((date: Date) => {
    const dateStr = date.toISOString().split('T')[0];

    const hasSchedule = schedules.some(schedule => {
      const scheduleDate = new Date(schedule.startTime).toISOString().split('T')[0];
      return scheduleDate === dateStr;
    });

    const hasTodo = todos.some(todo => {
      if (!todo.dueDate) return false;
      const todoDate = new Date(todo.dueDate).toISOString().split('T')[0];
      return todoDate === dateStr;
    });

    return hasSchedule || hasTodo;
  }, [schedules, todos]);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDeleteSchedule = useCallback(async (id: string) => {
    if (confirm('이 일정을 삭제하시겠습니까?')) {
      try {
        const response = await fetch(`/api/schedules?id=${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          await loadSchedules();
        }
      } catch (err) {
        console.error('Error deleting schedule:', err);
      }
    }
  }, [loadSchedules]);

  const handleDeleteTodo = useCallback(async (id: string) => {
    if (confirm('이 할 일을 삭제하시겠습니까?')) {
      try {
        const response = await fetch(`/api/todos?id=${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          await loadTodos();
        }
      } catch (err) {
        console.error('Error deleting todo:', err);
      }
    }
  }, [loadTodos]);

  const handleToggleTodo = useCallback(async (id: string, currentStatus: TodoItem['status']) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    const updates: Partial<TodoItem> = { status: newStatus };

    if (newStatus === 'completed') {
      updates.completedAt = new Date().toISOString();
    } else {
      updates.completedAt = undefined;
    }

    try {
      const response = await fetch(`/api/todos?id=${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (response.ok) {
        await loadTodos();
      }
    } catch (err) {
      console.error('Error updating todo:', err);
    }
  }, [loadTodos]);

  const sendToDiscord = useCallback(async () => {
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await fetch('/api/discord/send-schedule', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessage(data.message);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Discord 전송 중 오류가 발생했습니다.');
      console.error('Error sending to Discord:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const selectedDateStr = date instanceof Date ? date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }) : '';

  const priorityConfig = {
    low: {
      bg: 'bg-gray-100 dark:bg-gray-700',
      text: 'text-gray-700 dark:text-gray-300',
      icon: '🔵',
      label: '낮음'
    },
    medium: {
      bg: 'bg-blue-100 dark:bg-blue-900/40',
      text: 'text-blue-700 dark:text-blue-300',
      icon: '🟡',
      label: '보통'
    },
    high: {
      bg: 'bg-orange-100 dark:bg-orange-900/40',
      text: 'text-orange-700 dark:text-orange-300',
      icon: '🟠',
      label: '높음'
    },
    urgent: {
      bg: 'bg-red-100 dark:bg-red-900/40',
      text: 'text-red-700 dark:text-red-300',
      icon: '🔴',
      label: '긴급'
    },
  };

  const totalItems = selectedDateSchedules.length + selectedDateTodos.length;
  const completedTodos = selectedDateTodos.filter(t => t.status === 'completed').length;

  return (
    <div className="space-y-4">
      {/* Header with Discord Send Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📅 달력</h2>
        <button
          onClick={sendToDiscord}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center gap-2"
          title="오늘 날짜의 일정과 할 일을 Discord로 전송"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515a.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0a12.64 12.64 0 00-.617-1.25a.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057a19.9 19.9 0 005.993 3.03a.078.078 0 00.084-.028a14.09 14.09 0 001.226-1.994a.076.076 0 00-.041-.106a13.107 13.107 0 01-1.872-.892a.077.077 0 01-.008-.128a10.2 10.2 0 00.372-.292a.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127a12.299 12.299 0 01-1.873.892a.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028a19.839 19.839 0 006.002-3.03a.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
          </svg>
          <span className="hidden sm:inline">오늘 일정 전송</span>
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="p-3 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-600 text-green-700 dark:text-green-100 rounded-md">
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-100 rounded-md">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar - Left/Top */}
        <div className="lg:col-span-3">
          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
            <Calendar
              onChange={setDate}
              value={date}
              locale="ko-KR"
              className="w-full border-none"
              tileClassName={({ date }) => {
                return hasEvents(date) ? 'has-events' : '';
              }}
            />
          </div>

        {/* Monthly Summary */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-xl border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">전체 일정</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{schedules.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 p-4 rounded-xl border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">전체 할 일</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{todos.length}</p>
              </div>
            </div>
          </div>
        </div>
        </div>

        {/* Selected Date Details - Right/Bottom */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          {/* Date Header */}
          <div className="mb-6 pb-4 border-b-2 border-gradient-to-r from-purple-500 to-blue-500">
            <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
              {selectedDateStr}
            </h2>
            {totalItems > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">
                  📌 {totalItems}개 항목
                </span>
                {selectedDateTodos.length > 0 && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300">
                    ✅ {completedTodos}/{selectedDateTodos.length} 완료
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Schedules */}
          {selectedDateSchedules.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">
                  일정 ({selectedDateSchedules.length})
                </h3>
              </div>
              <div className="space-y-3">
                {selectedDateSchedules.map(schedule => (
                  <div
                    key={schedule.id}
                    className="group relative p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-l-4 border-green-500 rounded-r-xl hover:shadow-md transition-all duration-200 hover:translate-x-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2 mb-2">
                          <span className="text-lg">🗓️</span>
                          <h4 className="font-semibold text-sm text-gray-900 dark:text-white leading-tight">
                            {schedule.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 font-medium ml-7">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{formatTime(schedule.startTime)} - {formatTime(schedule.endTime)}</span>
                        </div>
                        {schedule.description && (
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 ml-7 leading-relaxed">
                            {schedule.description}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteSchedule(schedule.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg"
                        title="삭제"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Todos */}
          {selectedDateTodos.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 bg-gradient-to-br from-purple-500 to-violet-500 rounded-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">
                  할 일 ({selectedDateTodos.length})
                </h3>
              </div>
              <div className="space-y-3">
                {selectedDateTodos.map(todo => {
                  const priorityInfo = priorityConfig[todo.priority];
                  return (
                    <div
                      key={todo.id}
                      className={`group relative p-4 bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border-l-4 border-purple-500 rounded-r-xl hover:shadow-md transition-all duration-200 hover:translate-x-1 ${
                        todo.status === 'completed' ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleTodo(todo.id, todo.status)}
                          className="mt-0.5 flex-shrink-0 hover:scale-110 transition-transform"
                        >
                          {todo.status === 'completed' ? (
                            <div className="relative">
                              <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                          ) : (
                            <svg className="h-6 w-6 text-gray-400 hover:text-purple-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <circle cx="12" cy="12" r="9" strokeWidth={2.5} />
                            </svg>
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <h4 className={`font-semibold text-sm text-gray-900 dark:text-white leading-tight mb-2 ${
                            todo.status === 'completed' ? 'line-through' : ''
                          }`}>
                            {todo.title}
                          </h4>
                          {todo.description && (
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 leading-relaxed">
                              {todo.description}
                            </p>
                          )}
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full ${priorityInfo.bg} ${priorityInfo.text}`}>
                              <span>{priorityInfo.icon}</span>
                              <span>{priorityInfo.label}</span>
                            </span>
                            {todo.tags && todo.tags.length > 0 && (
                              <div className="flex gap-1">
                                {todo.tags.slice(0, 2).map((tag, idx) => (
                                  <span key={idx} className="px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteTodo(todo.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg"
                          title="삭제"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty State */}
          {selectedDateSchedules.length === 0 && selectedDateTodos.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                이 날짜에 일정이나 할 일이 없습니다
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                새로운 일정을 추가해보세요
              </p>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
