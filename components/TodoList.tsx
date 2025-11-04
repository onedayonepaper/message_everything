'use client';

import { useState, useEffect } from 'react';
import { TodoItem } from '@/types';
import TodoForm from './TodoForm';

const priorityColors = {
  low: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
  medium: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
  high: 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200',
  urgent: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
};

const priorityLabels = {
  low: '낮음',
  medium: '보통',
  high: '높음',
  urgent: '긴급',
};

const statusColors = {
  pending: 'border-gray-400',
  in_progress: 'border-blue-500',
  completed: 'border-green-500',
  cancelled: 'border-red-500',
};

const statusLabels = {
  pending: '대기',
  in_progress: '진행중',
  completed: '완료',
  cancelled: '취소',
};

export default function TodoList() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Load todos from file system
  const loadTodos = async () => {
    try {
      const response = await fetch('/api/todos');
      const data = await response.json();
      if (data.success) {
        setTodos(data.todos);
      }
    } catch (err) {
      console.error('Error loading todos:', err);
    }
  };

  useEffect(() => {
    loadTodos();
  }, []);

  const handleDelete = async (id: string) => {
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
  };

  const handleToggleStatus = async (id: string, currentStatus: TodoItem['status']) => {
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
  };

  const handleSuccess = () => {
    loadTodos();
    setShowForm(false);
  };

  // Filter todos
  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return todo.status !== 'completed' && todo.status !== 'cancelled';
    if (filter === 'completed') return todo.status === 'completed';
    return true;
  });

  // Sort by priority and due date
  const sortedTodos = [...filteredTodos].sort((a, b) => {
    // Completed items go to bottom
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;

    // Then by priority
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;

    // Then by due date
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;

    return 0;
  });

  // Calculate stats
  const stats = {
    total: todos.length,
    active: todos.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length,
    completed: todos.filter(t => t.status === 'completed').length,
  };

  return (
    <div className="space-y-4">
      {/* Header with Add Button */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <h2 className="text-xl font-semibold">
          할 일 ({filter === 'all' ? stats.total : filter === 'active' ? stats.active : stats.completed})
        </h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 flex items-center gap-2"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showForm ? "M6 18L18 6M6 6l12 12" : "M12 4v16m8-8H4"} />
          </svg>
          {showForm ? '취소' : '할 일 추가'}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
          <TodoForm onSuccess={handleSuccess} />
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 text-sm">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 rounded-full font-medium transition-colors ${
            filter === 'all'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          전체 ({stats.total})
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`px-3 py-1 rounded-full font-medium transition-colors ${
            filter === 'active'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          진행중 ({stats.active})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`px-3 py-1 rounded-full font-medium transition-colors ${
            filter === 'completed'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          완료 ({stats.completed})
        </button>
      </div>

      {/* Todo List */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {sortedTodos.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            {filter === 'all' ? '할 일이 없습니다. "할 일 추가" 버튼을 클릭하세요.' : `${filter === 'active' ? '진행중인' : '완료된'} 할 일이 없습니다.`}
          </div>
        ) : (
          sortedTodos.map((item) => (
            <div
              key={item.id}
              className={`p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-650 transition-colors border-l-4 ${statusColors[item.status]} ${item.status === 'completed' ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox */}
                <button
                  onClick={() => handleToggleStatus(item.id, item.status)}
                  className="mt-1 flex-shrink-0"
                >
                  {item.status === 'completed' ? (
                    <svg className="h-6 w-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="9" strokeWidth={2} />
                    </svg>
                  )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className={`font-semibold text-gray-900 dark:text-white flex-1 ${item.status === 'completed' ? 'line-through' : ''}`}>
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded ${priorityColors[item.priority]}`}>
                        {priorityLabels[item.priority]}
                      </span>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 p-1"
                        title="삭제"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {item.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                      {item.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <span className="font-medium">상태:</span>
                      <span>{statusLabels[item.status]}</span>
                    </div>

                    {item.dueDate && (
                      <div className="flex items-center gap-1">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>마감: {new Date(item.dueDate).toLocaleDateString('ko-KR')}</span>
                      </div>
                    )}
                  </div>

                  {item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
