'use client';

import { useState } from 'react';
import { TodoItem } from '@/types';

const priorities = ['low', 'medium', 'high', 'urgent'] as const;
const statuses = ['pending', 'in_progress', 'completed', 'cancelled'] as const;

const priorityLabels = {
  low: '낮음',
  medium: '보통',
  high: '높음',
  urgent: '긴급',
};

const statusLabels = {
  pending: '대기',
  in_progress: '진행중',
  completed: '완료',
  cancelled: '취소',
};

export default function TodoForm({ onSuccess }: { onSuccess?: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as TodoItem['priority'],
    status: 'pending' as TodoItem['status'],
    dueDate: '',
    tags: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const tags = formData.tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description || undefined,
          priority: formData.priority,
          status: formData.status,
          dueDate: formData.dueDate || undefined,
          tags,
        }),
      });

      if (response.ok) {
        // Reset form
        setFormData({
          title: '',
          description: '',
          priority: 'medium',
          status: 'pending',
          dueDate: '',
          tags: '',
        });

        onSuccess?.();
      }
    } catch (err) {
      console.error('Error creating todo:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="todo-title" className="block text-sm font-medium mb-1">
          할 일 제목 *
        </label>
        <input
          id="todo-title"
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="할 일 제목을 입력하세요"
        />
      </div>

      <div>
        <label htmlFor="todo-description" className="block text-sm font-medium mb-1">
          설명
        </label>
        <textarea
          id="todo-description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="상세 설명을 입력하세요"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="todo-priority" className="block text-sm font-medium mb-1">
            우선순위 *
          </label>
          <select
            id="todo-priority"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value as TodoItem['priority'] })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priorityLabels[priority]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="todo-status" className="block text-sm font-medium mb-1">
            상태 *
          </label>
          <select
            id="todo-status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as TodoItem['status'] })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="todo-duedate" className="block text-sm font-medium mb-1">
          마감일
        </label>
        <input
          id="todo-duedate"
          type="date"
          value={formData.dueDate}
          onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>

      <div>
        <label htmlFor="todo-tags" className="block text-sm font-medium mb-1">
          태그 (쉼표로 구분)
        </label>
        <input
          id="todo-tags"
          type="text"
          value={formData.tags}
          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="업무, 개인, 학습"
        />
      </div>

      <button
        type="submit"
        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
      >
        할 일 추가
      </button>
    </form>
  );
}
