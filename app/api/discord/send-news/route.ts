import { NextRequest, NextResponse } from 'next/server';
import { readAllFiles } from '@/lib/fileStorage';
import { getDiscordWebhookUrl } from '@/lib/env';
import { NewsItem } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Validate Discord webhook URL
    const webhookUrl = getDiscordWebhookUrl();

    // Load all news
    const allNews = await readAllFiles<NewsItem>('news');

    // Get today's date in KST
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Filter today's news
    const todayNews = allNews.filter(item => {
      const newsDate = new Date(item.publishedAt).toISOString().split('T')[0];
      return newsDate === todayStr;
    });

    if (todayNews.length === 0) {
      return NextResponse.json(
        { success: false, message: '오늘 날짜의 뉴스가 없습니다.' },
        { status: 404 }
      );
    }

    // Sort by category
    const newsByCategory: Record<string, NewsItem[]> = {};
    todayNews.forEach(item => {
      if (!newsByCategory[item.category]) {
        newsByCategory[item.category] = [];
      }
      newsByCategory[item.category].push(item);
    });

    // Create Discord message
    const dateStr = today.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });

    // Discord embeds (최대 10개)
    const embeds = [];

    // Add header embed
    embeds.push({
      title: `📰 ${dateStr} AI 뉴스`,
      description: `오늘의 AI 관련 뉴스 **${todayNews.length}개**를 전달합니다.`,
      color: 0x5865F2, // Discord blurple color
      timestamp: new Date().toISOString()
    });

    // Add news by category (최대 9개 embeds)
    let newsCount = 0;
    for (const [category, items] of Object.entries(newsByCategory)) {
      if (embeds.length >= 10) break;

      const categoryColor = {
        AI: 0x3B82F6,      // blue
        ML: 0x10B981,      // green
        LLM: 0x8B5CF6,     // purple
        Research: 0xF59E0B, // amber
        Industry: 0xEF4444, // red
        Other: 0x6B7280    // gray
      }[category] || 0x6B7280;

      const fields = items.slice(0, 5).map(item => ({
        name: item.title.length > 100 ? item.title.substring(0, 100) + '...' : item.title,
        value: `${item.content.substring(0, 150)}${item.content.length > 150 ? '...' : ''}\n[🔗 기사 보기](${item.url})`,
        inline: false
      }));

      embeds.push({
        title: `${getCategoryEmoji(category)} ${category} 뉴스 (${items.length}개)`,
        fields: fields,
        color: categoryColor
      });

      newsCount += items.length;
      if (newsCount >= 25) break; // Discord limit
    }

    // Send to Discord
    const discordResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'AI 뉴스봇',
        avatar_url: 'https://cdn-icons-png.flaticon.com/512/3721/3721679.png',
        embeds: embeds
      }),
    });

    if (!discordResponse.ok) {
      const errorText = await discordResponse.text();
      console.error('Discord API Error:', errorText);
      return NextResponse.json(
        { success: false, message: 'Discord 전송에 실패했습니다.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `오늘의 뉴스 ${todayNews.length}개를 Discord로 전송했습니다.`,
      count: todayNews.length
    });

  } catch (error) {
    console.error('Error sending to Discord:', error);

    // Handle specific error cases
    const message = error instanceof Error
      ? error.message.includes('DISCORD_WEBHOOK_URL')
        ? 'Discord Webhook URL이 설정되지 않았습니다. .env.local 파일을 확인하세요.'
        : error.message
      : 'Discord 전송 중 오류가 발생했습니다.';

    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

function getCategoryEmoji(category: string): string {
  const emojiMap: Record<string, string> = {
    AI: '🤖',
    ML: '🧠',
    LLM: '💬',
    Research: '🔬',
    Industry: '🏢',
    Other: '📌'
  };
  return emojiMap[category] || '📰';
}
