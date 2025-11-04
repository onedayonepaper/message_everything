import { NextResponse } from 'next/server';
import { readAllFiles, writeFile, deleteFile } from '@/lib/fileStorage';
import { NewsItem } from '@/types';

const NEWS_DIR = 'news';

// GET: Fetch all saved news
export async function GET() {
  try {
    const news = await readAllFiles<NewsItem>(NEWS_DIR);
    return NextResponse.json({ success: true, news });
  } catch (error) {
    console.error('Error fetching news:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch news' },
      { status: 500 }
    );
  }
}

// POST: Save news items (from RSS or manual) with duplicate detection
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body) ? body : [body];

    // Read existing news to check for duplicates
    const existingNews = await readAllFiles<NewsItem>(NEWS_DIR);
    const existingUrls = new Set(existingNews.map(n => n.url).filter(Boolean));
    const existingTitles = new Map(existingNews.map(n => [n.title.toLowerCase().trim(), n]));

    const savedItems: NewsItem[] = [];
    const duplicateItems: NewsItem[] = [];
    const updatedItems: NewsItem[] = [];

    for (const item of items) {
      // Check for duplicates by URL (primary method)
      if (item.url && existingUrls.has(item.url)) {
        // Found duplicate by URL
        const existing = existingNews.find(n => n.url === item.url);

        // Update if the new item has a more recent publishedAt date
        if (existing && new Date(item.publishedAt) > new Date(existing.publishedAt)) {
          const updatedNews: NewsItem = {
            ...existing,
            title: item.title,
            content: item.content,
            source: item.source,
            publishedAt: item.publishedAt,
            category: item.category,
            tags: item.tags || existing.tags,
          };

          await writeFile(NEWS_DIR, existing.id, updatedNews);
          updatedItems.push(updatedNews);
        } else {
          duplicateItems.push(item);
        }
        continue;
      }

      // Check for duplicates by title (secondary method)
      const normalizedTitle = item.title.toLowerCase().trim();
      if (existingTitles.has(normalizedTitle)) {
        duplicateItems.push(item);
        continue;
      }

      // Not a duplicate - save new item
      const newNews: NewsItem = {
        id: item.id || `news_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: item.title,
        content: item.content,
        source: item.source,
        url: item.url,
        publishedAt: item.publishedAt,
        category: item.category,
        tags: item.tags || [],
        createdAt: item.createdAt || new Date().toISOString(),
      };

      await writeFile(NEWS_DIR, newNews.id, newNews);
      savedItems.push(newNews);
    }

    return NextResponse.json({
      success: true,
      news: savedItems,
      stats: {
        total: items.length,
        new: savedItems.length,
        duplicates: duplicateItems.length,
        updated: updatedItems.length,
      }
    });
  } catch (error) {
    console.error('Error saving news:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save news' },
      { status: 500 }
    );
  }
}

// DELETE: Delete a news item
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID is required' },
        { status: 400 }
      );
    }

    await deleteFile(NEWS_DIR, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting news:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete news' },
      { status: 500 }
    );
  }
}
