import { NextResponse } from 'next/server';
import Parser from 'rss-parser';
import { NewsItem } from '@/types';

const parser = new Parser({
  customFields: {
    item: ['source', 'media:content'],
  },
});

// Google News RSS URLs for different AI topics
const RSS_FEEDS = [
  {
    url: `https://news.google.com/rss/search?q=${encodeURIComponent('AI 인공지능')}&hl=ko&gl=KR&ceid=KR:ko`,
    category: 'AI' as const,
  },
  {
    url: `https://news.google.com/rss/search?q=${encodeURIComponent('ChatGPT GPT')}&hl=ko&gl=KR&ceid=KR:ko`,
    category: 'LLM' as const,
  },
  {
    url: `https://news.google.com/rss/search?q=${encodeURIComponent('머신러닝 딥러닝')}&hl=ko&gl=KR&ceid=KR:ko`,
    category: 'ML' as const,
  },
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const limit = parseInt(searchParams.get('limit') || '10');

    let allItems: Omit<NewsItem, 'id' | 'createdAt'>[] = [];

    // Fetch from selected feed or all feeds
    const feedsToFetch = category
      ? RSS_FEEDS.filter(feed => feed.category === category)
      : RSS_FEEDS;

    for (const feed of feedsToFetch) {
      try {
        const response = await fetch(feed.url);
        const xmlText = await response.text();
        const rssFeed = await parser.parseString(xmlText);

        const items = rssFeed.items.slice(0, limit).map((item) => {
          // Extract source from title (usually format: "Title - Source")
          const titleParts = item.title?.split(' - ') || [];
          const source = titleParts.length > 1 ? titleParts[titleParts.length - 1] : 'Unknown';
          const title = titleParts.length > 1 ? titleParts.slice(0, -1).join(' - ') : item.title || '';

          // Extract tags from content
          const tags: string[] = [feed.category];
          if (item.contentSnippet) {
            const keywords = ['AI', 'ChatGPT', 'GPT', '머신러닝', '딥러닝', 'OpenAI', '구글', 'MS'];
            keywords.forEach(keyword => {
              if (item.contentSnippet?.includes(keyword) && !tags.includes(keyword)) {
                tags.push(keyword);
              }
            });
          }

          return {
            title,
            content: item.contentSnippet || item.content || '',
            source,
            url: item.link,
            publishedAt: item.pubDate || new Date().toISOString(),
            category: feed.category,
            tags,
          };
        });

        allItems = [...allItems, ...items];
      } catch (feedError) {
        console.error(`Error fetching feed ${feed.url}:`, feedError);
      }
    }

    // Sort by published date (newest first)
    allItems.sort((a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    // Limit total results
    const limitedItems = allItems.slice(0, limit * 2);

    return NextResponse.json({
      success: true,
      count: limitedItems.length,
      items: limitedItems,
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch news',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
