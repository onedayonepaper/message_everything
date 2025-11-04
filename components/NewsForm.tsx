'use client';

import { useState } from 'react';
import { addNews } from '@/lib/storage';
import { NewsItem } from '@/types';

const categories = ['AI', 'ML', 'LLM', 'Research', 'Industry', 'Other'] as const;

export default function NewsForm({ onSuccess }: { onSuccess?: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    source: '',
    url: '',
    category: 'AI' as NewsItem['category'],
    publishedAt: new Date().toISOString().split('T')[0],
    tags: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const tags = formData.tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    addNews({
      title: formData.title,
      content: formData.content,
      source: formData.source,
      url: formData.url || undefined,
      category: formData.category,
      publishedAt: formData.publishedAt,
      tags,
    });

    // Reset form
    setFormData({
      title: '',
      content: '',
      source: '',
      url: '',
      category: 'AI',
      publishedAt: new Date().toISOString().split('T')[0],
      tags: '',
    });

    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="news-title" className="block text-sm font-medium mb-1">
          제목 *
        </label>
        <input
          id="news-title"
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="AI 뉴스 제목을 입력하세요"
        />
      </div>

      <div>
        <label htmlFor="news-content" className="block text-sm font-medium mb-1">
          내용 *
        </label>
        <textarea
          id="news-content"
          required
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="뉴스 내용을 입력하세요"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="news-source" className="block text-sm font-medium mb-1">
            출처 *
          </label>
          <input
            id="news-source"
            type="text"
            required
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="예: TechCrunch"
          />
        </div>

        <div>
          <label htmlFor="news-url" className="block text-sm font-medium mb-1">
            URL
          </label>
          <input
            id="news-url"
            type="url"
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="news-category" className="block text-sm font-medium mb-1">
            카테고리 *
          </label>
          <select
            id="news-category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value as NewsItem['category'] })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="news-date" className="block text-sm font-medium mb-1">
            발행일 *
          </label>
          <input
            id="news-date"
            type="date"
            required
            value={formData.publishedAt}
            onChange={(e) => setFormData({ ...formData, publishedAt: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label htmlFor="news-tags" className="block text-sm font-medium mb-1">
          태그 (쉼표로 구분)
        </label>
        <input
          id="news-tags"
          type="text"
          value={formData.tags}
          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="GPT-4, OpenAI, ChatGPT"
        />
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        뉴스 추가
      </button>
    </form>
  );
}
