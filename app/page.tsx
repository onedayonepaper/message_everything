'use client';

import { useState } from 'react';
import CalendarView from '@/components/CalendarView';
import NewsList from '@/components/NewsList';
import ScheduleList from '@/components/ScheduleList';
import TodoList from '@/components/TodoList';

type TabType = 'calendar' | 'news' | 'schedule' | 'todo';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('calendar');

  const tabs = [
    { id: 'calendar' as TabType, label: '📅 달력', color: 'purple' },
    { id: 'news' as TabType, label: '📰 AI 뉴스', color: 'blue' },
    { id: 'schedule' as TabType, label: '🗓️ 일정', color: 'green' },
    { id: 'todo' as TabType, label: '✅ To-Do', color: 'orange' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Message Everything
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            실시간 AI 뉴스, 일정, To-Do를 한 곳에서 관리하세요
          </p>
        </header>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 bg-white dark:bg-gray-800 p-2 rounded-lg shadow-md">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex-1 py-3 px-4 rounded-md font-medium transition-all
                ${
                  activeTab === tab.id
                    ? `bg-${tab.color}-600 text-white shadow-lg`
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }
              `}
              style={
                activeTab === tab.id
                  ? {
                      backgroundColor:
                        tab.color === 'purple'
                          ? '#9333ea'
                          : tab.color === 'blue'
                          ? '#2563eb'
                          : tab.color === 'green'
                          ? '#16a34a'
                          : '#ea580c',
                    }
                  : {}
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Container */}
        {activeTab === 'calendar' ? (
          <CalendarView />
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            {activeTab === 'news' && <NewsList />}
            {activeTab === 'schedule' && <ScheduleList />}
            {activeTab === 'todo' && <TodoList />}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          데이터는 파일 시스템에 저장됩니다
        </footer>
      </div>
    </div>
  );
}
