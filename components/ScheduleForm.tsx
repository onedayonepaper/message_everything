'use client';

import { useState } from 'react';

export default function ScheduleForm({ onSuccess }: { onSuccess?: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    location: '',
    attendees: '',
    isAllDay: false,
    reminder: '30',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const attendees = formData.attendees
      .split(',')
      .map(att => att.trim())
      .filter(att => att.length > 0);

    try {
      const response = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          startTime: formData.startTime,
          endTime: formData.endTime,
          location: formData.location || undefined,
          attendees: attendees.length > 0 ? attendees : undefined,
          isAllDay: formData.isAllDay,
          reminder: formData.reminder ? parseInt(formData.reminder) : undefined,
        }),
      });

      if (response.ok) {
        // Reset form
        setFormData({
          title: '',
          description: '',
          startTime: '',
          endTime: '',
          location: '',
          attendees: '',
          isAllDay: false,
          reminder: '30',
        });

        onSuccess?.();
      }
    } catch (err) {
      console.error('Error creating schedule:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="schedule-title" className="block text-sm font-medium mb-1">
          일정 제목 *
        </label>
        <input
          id="schedule-title"
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="일정 제목을 입력하세요"
        />
      </div>

      <div>
        <label htmlFor="schedule-description" className="block text-sm font-medium mb-1">
          설명
        </label>
        <textarea
          id="schedule-description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="일정에 대한 설명을 입력하세요"
        />
      </div>

      <div className="flex items-center gap-2 mb-4">
        <input
          id="schedule-allday"
          type="checkbox"
          checked={formData.isAllDay}
          onChange={(e) => setFormData({ ...formData, isAllDay: e.target.checked })}
          className="w-4 h-4 text-green-600 rounded focus:ring-2 focus:ring-green-500"
        />
        <label htmlFor="schedule-allday" className="text-sm font-medium">
          종일 일정
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="schedule-start" className="block text-sm font-medium mb-1">
            시작 시간 *
          </label>
          <input
            id="schedule-start"
            type={formData.isAllDay ? 'date' : 'datetime-local'}
            required
            value={formData.startTime}
            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label htmlFor="schedule-end" className="block text-sm font-medium mb-1">
            종료 시간 *
          </label>
          <input
            id="schedule-end"
            type={formData.isAllDay ? 'date' : 'datetime-local'}
            required
            value={formData.endTime}
            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      <div>
        <label htmlFor="schedule-location" className="block text-sm font-medium mb-1">
          장소
        </label>
        <input
          id="schedule-location"
          type="text"
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="예: 회의실 A, Zoom"
        />
      </div>

      <div>
        <label htmlFor="schedule-attendees" className="block text-sm font-medium mb-1">
          참석자 (쉼표로 구분)
        </label>
        <input
          id="schedule-attendees"
          type="text"
          value={formData.attendees}
          onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="홍길동, 김철수"
        />
      </div>

      <div>
        <label htmlFor="schedule-reminder" className="block text-sm font-medium mb-1">
          알림 (분 전)
        </label>
        <select
          id="schedule-reminder"
          value={formData.reminder}
          onChange={(e) => setFormData({ ...formData, reminder: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">알림 없음</option>
          <option value="5">5분 전</option>
          <option value="15">15분 전</option>
          <option value="30">30분 전</option>
          <option value="60">1시간 전</option>
          <option value="1440">1일 전</option>
        </select>
      </div>

      <button
        type="submit"
        className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
      >
        일정 추가
      </button>
    </form>
  );
}
