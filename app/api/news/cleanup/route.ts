import { NextResponse } from 'next/server';
import { readAllFiles, writeFile, deleteFile } from '@/lib/fileStorage';
import { NewsItem } from '@/types';

const NEWS_DIR = 'news';

// POST: Remove duplicate news items from existing saved news
export async function POST() {
  try {
    // Read all existing news
    const allNews = await readAllFiles<NewsItem>(NEWS_DIR);

    if (allNews.length === 0) {
      return NextResponse.json({
        success: true,
        stats: {
          total: 0,
          kept: 0,
          removed: 0,
        }
      });
    }

    // Track unique news by URL and title
    const uniqueByUrl = new Map<string, NewsItem>();
    const uniqueByTitle = new Map<string, NewsItem>();
    const itemsToRemove: string[] = [];
    let removedCount = 0;

    for (const item of allNews) {
      let isDuplicate = false;

      // Check for URL duplicates
      if (item.url) {
        const existing = uniqueByUrl.get(item.url);

        if (existing) {
          // Keep the one with more recent publishedAt
          const itemDate = new Date(item.publishedAt);
          const existingDate = new Date(existing.publishedAt);

          if (itemDate > existingDate) {
            // New item is newer, remove old one
            itemsToRemove.push(existing.id);
            uniqueByUrl.set(item.url, item);
            // Update title map as well
            const normalizedTitle = item.title.toLowerCase().trim();
            uniqueByTitle.set(normalizedTitle, item);
          } else {
            // Existing is newer or same, remove new item
            itemsToRemove.push(item.id);
          }
          isDuplicate = true;
        } else {
          uniqueByUrl.set(item.url, item);
        }
      }

      // Check for title duplicates (only if not already marked as duplicate by URL)
      if (!isDuplicate) {
        const normalizedTitle = item.title.toLowerCase().trim();
        const existing = uniqueByTitle.get(normalizedTitle);

        if (existing) {
          // Keep the one with more recent publishedAt
          const itemDate = new Date(item.publishedAt);
          const existingDate = new Date(existing.publishedAt);

          if (itemDate > existingDate) {
            // New item is newer, remove old one
            itemsToRemove.push(existing.id);
            uniqueByTitle.set(normalizedTitle, item);
          } else {
            // Existing is newer or same, remove new item
            itemsToRemove.push(item.id);
          }
        } else {
          uniqueByTitle.set(normalizedTitle, item);
        }
      }
    }

    // Remove duplicate files
    for (const id of itemsToRemove) {
      try {
        await deleteFile(NEWS_DIR, id);
        removedCount++;
      } catch (error) {
        console.error(`Failed to delete duplicate news ${id}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        total: allNews.length,
        kept: allNews.length - removedCount,
        removed: removedCount,
      }
    });
  } catch (error) {
    console.error('Error cleaning up news:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to cleanup news' },
      { status: 500 }
    );
  }
}
