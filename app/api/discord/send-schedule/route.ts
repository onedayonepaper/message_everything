import { NextRequest, NextResponse } from 'next/server';
import { readAllFiles } from '@/lib/fileStorage';
import { getDiscordWebhookUrl } from '@/lib/env';
import { ScheduleItem, TodoItem } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Validate Discord webhook URL
    const webhookUrl = getDiscordWebhookUrl();

    // Load all schedules and todos
    const allSchedules = await readAllFiles<ScheduleItem>('schedules');
    const allTodos = await readAllFiles<TodoItem>('todos');

    // Get today's date in KST
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Filter today's schedules
    const todaySchedules = allSchedules.filter(schedule => {
      const scheduleDate = new Date(schedule.startTime).toISOString().split('T')[0];
      return scheduleDate === todayStr;
    });

    // Filter today's todos
    const todayTodos = allTodos.filter(todo => {
      if (!todo.dueDate) return false;
      const todoDate = new Date(todo.dueDate).toISOString().split('T')[0];
      return todoDate === todayStr;
    });

    if (todaySchedules.length === 0 && todayTodos.length === 0) {
      return NextResponse.json(
        { success: false, message: '오늘 날짜의 일정이나 할 일이 없습니다.' },
        { status: 404 }
      );
    }

    // Create Discord message
    const dateStr = today.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });

    // Discord embeds
    const embeds = [];

    // Add header embed
    embeds.push({
      title: `📅 ${dateStr} 일정 & 할 일`,
      description: `오늘의 일정 **${todaySchedules.length}개**, 할 일 **${todayTodos.length}개**를 전달합니다.`,
      color: 0x10B981, // Green color
      timestamp: new Date().toISOString()
    });

    // Add schedules embed
    if (todaySchedules.length > 0) {
      const scheduleFields = todaySchedules.slice(0, 10).map(schedule => {
        const startTime = new Date(schedule.startTime).toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
        });
        const endTime = new Date(schedule.endTime).toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
        });

        let value = `⏰ ${startTime} - ${endTime}`;
        if (schedule.description) {
          value += `\n${schedule.description}`;
        }

        return {
          name: `🗓️ ${schedule.title}`,
          value: value,
          inline: false
        };
      });

      embeds.push({
        title: `일정 (${todaySchedules.length}개)`,
        fields: scheduleFields,
        color: 0x10B981 // Green
      });
    }

    // Add todos embed grouped by priority
    if (todayTodos.length > 0) {
      const todosByPriority: Record<string, TodoItem[]> = {
        urgent: [],
        high: [],
        medium: [],
        low: []
      };

      todayTodos.forEach(todo => {
        todosByPriority[todo.priority].push(todo);
      });

      const priorityConfig = {
        urgent: { emoji: '🔴', label: '긴급', color: 0xEF4444 },
        high: { emoji: '🟠', label: '높음', color: 0xF59E0B },
        medium: { emoji: '🟡', label: '보통', color: 0x3B82F6 },
        low: { emoji: '🔵', label: '낮음', color: 0x6B7280 }
      };

      for (const [priority, todos] of Object.entries(todosByPriority)) {
        if (todos.length === 0) continue;

        const config = priorityConfig[priority as keyof typeof priorityConfig];
        const todoFields = todos.slice(0, 10).map(todo => {
          const status = todo.status === 'completed' ? '✅' : '⬜';
          let value = status;

          if (todo.description) {
            value += ` ${todo.description}`;
          }

          if (todo.tags && todo.tags.length > 0) {
            value += `\n🏷️ ${todo.tags.slice(0, 3).map(t => `#${t}`).join(' ')}`;
          }

          return {
            name: `${config.emoji} ${todo.title}`,
            value: value || '할 일',
            inline: false
          };
        });

        embeds.push({
          title: `${config.emoji} ${config.label} 우선순위 할 일 (${todos.length}개)`,
          fields: todoFields,
          color: config.color
        });

        if (embeds.length >= 10) break; // Discord limit
      }
    }

    // Send to Discord
    const discordResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: '일정 & 할일 봇',
        avatar_url: 'https://cdn-icons-png.flaticon.com/512/3176/3176366.png',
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
      message: `오늘의 일정 ${todaySchedules.length}개, 할 일 ${todayTodos.length}개를 Discord로 전송했습니다.`,
      scheduleCount: todaySchedules.length,
      todoCount: todayTodos.length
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
