'use client';

import { useState, useEffect } from 'react';
import { NewsItem } from '@/types';

const categories = ['All', 'AI', 'ML', 'LLM', 'Research', 'Industry', 'Other'] as const;

export default function NewsList() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  // Load saved news from file system
  const loadNews = async () => {
    try {
      const response = await fetch('/api/news/save');
      const data = await response.json();
      if (data.success) {
        setNews(data.news);
      }
    } catch (err) {
      console.error('Error loading news:', err);
    }
  };

  // Clean up duplicates from existing news
  const cleanupDuplicates = async () => {
    try {
      const response = await fetch('/api/news/cleanup', {
        method: 'POST',
      });
      const data = await response.json();

      if (data.success && data.stats.removed > 0) {
        setSuccessMessage(`중복 제거: ${data.stats.removed}개 제거됨, ${data.stats.kept}개 유지`);
        await loadNews();
      }
    } catch (err) {
      console.error('Error cleaning up duplicates:', err);
    }
  };

  useEffect(() => {
    const initializeNews = async () => {
      await loadNews();
      await cleanupDuplicates();
    };
    initializeNews();
  }, []);

  // Fetch news from Google News RSS and save to files
  const fetchNews = async () => {
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      // Fetch from RSS
      const categoryParam = selectedCategory !== 'All' ? `?category=${selectedCategory}` : '';
      const response = await fetch(`/api/news${categoryParam}`);
      const data = await response.json();

      if (data.success) {
        // Save to file system
        const saveResponse = await fetch('/api/news/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data.items),
        });

        const saveData = await saveResponse.json();
        if (saveData.success) {
          // Display statistics
          const stats = saveData.stats;
          const messages = [];

          if (stats.new > 0) {
            messages.push(`${stats.new}개의 새 뉴스 추가`);
          }
          if (stats.updated > 0) {
            messages.push(`${stats.updated}개 업데이트`);
          }
          if (stats.duplicates > 0) {
            messages.push(`${stats.duplicates}개 중복 건너뜀`);
          }

          const message = messages.length > 0
            ? messages.join(', ') + ` (총 ${stats.total}개 확인)`
            : '새로운 뉴스가 없습니다';

          setSuccessMessage(message);

          // Reload all news and clean up any remaining duplicates
          await loadNews();
          await cleanupDuplicates();
        }
      } else {
        setError(data.message || 'Failed to fetch news');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch news');
      console.error('Error fetching news:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('이 뉴스를 삭제하시겠습니까?')) {
      try {
        const response = await fetch(`/api/news/save?id=${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          await loadNews();
        }
      } catch (err) {
        console.error('Error deleting news:', err);
      }
    }
  };

  const sendToDiscord = async () => {
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await fetch('/api/discord/send-news', {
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
  };

  // Filter news by category
  const filteredNews = selectedCategory === 'All'
    ? news
    : news.filter(item => item.category === selectedCategory);

  // Sort by published date (newest first)
  const sortedNews = [...filteredNews].sort((a, b) =>
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return (
    <div className="space-y-4">
      {/* Header with Fetch Button */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <h2 className="text-xl font-semibold">AI 뉴스 ({filteredNews.length})</h2>
        <div className="flex gap-2">
          <button
            onClick={sendToDiscord}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center gap-2"
            title="오늘 날짜의 뉴스를 Discord로 전송"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515a.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0a12.64 12.64 0 00-.617-1.25a.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057a19.9 19.9 0 005.993 3.03a.078.078 0 00.084-.028a14.09 14.09 0 001.226-1.994a.076.076 0 00-.041-.106a13.107 13.107 0 01-1.872-.892a.077.077 0 01-.008-.128a10.2 10.2 0 00.372-.292a.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127a12.299 12.299 0 01-1.873.892a.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028a19.839 19.839 0 006.002-3.03a.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
            </svg>
            <span className="hidden sm:inline">오늘의 뉴스 전송</span>
          </button>
          <button
            onClick={fetchNews}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                가져오는 중...
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                최신 뉴스 가져오기
              </>
            )}
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {cat}
          </button>
        ))}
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

      {/* News List */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {sortedNews.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            {loading ? '뉴스를 불러오는 중...' : '뉴스가 없습니다. "최신 뉴스 가져오기" 버튼을 클릭하세요.'}
          </div>
        ) : (
          sortedNews.map((item) => (
            <div
              key={item.id}
              className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-650 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold text-gray-900 dark:text-white flex-1">
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
                    >
                      {item.title}
                    </a>
                  ) : (
                    item.title
                  )}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded">
                    {item.category}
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

              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">
                {item.content}
              </p>

              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>{item.source}</span>
                <span>{new Date(item.publishedAt).toLocaleDateString('ko-KR')}</span>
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
          ))
        )}
      </div>
    </div>
  );
}
