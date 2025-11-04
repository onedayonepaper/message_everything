import { NextResponse } from 'next/server';
import { readAllFiles, writeFile, deleteFile } from '@/lib/fileStorage';
import { ScheduleItem } from '@/types';

const SCHEDULES_DIR = 'schedules';

// GET: Fetch all schedules
export async function GET() {
  try {
    const schedules = await readAllFiles<ScheduleItem>(SCHEDULES_DIR);
    return NextResponse.json({ success: true, schedules });
  } catch (error) {
    console.error('Error fetching schedules:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch schedules' },
      { status: 500 }
    );
  }
}

// POST: Create a new schedule
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const newSchedule: ScheduleItem = {
      id: `schedule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: body.title,
      description: body.description || '',
      startTime: body.startTime,
      endTime: body.endTime,
      location: body.location,
      attendees: body.attendees,
      isAllDay: body.isAllDay || false,
      reminder: body.reminder,
      createdAt: new Date().toISOString(),
    };

    await writeFile(SCHEDULES_DIR, newSchedule.id, newSchedule);

    return NextResponse.json({ success: true, schedule: newSchedule });
  } catch (error) {
    console.error('Error creating schedule:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create schedule' },
      { status: 500 }
    );
  }
}

// DELETE: Delete a schedule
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

    await deleteFile(SCHEDULES_DIR, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting schedule:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete schedule' },
      { status: 500 }
    );
  }
}

// PATCH: Update a schedule
export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const schedules = await readAllFiles<ScheduleItem>(SCHEDULES_DIR);
    const existing = schedules.find(s => s.id === id);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Schedule not found' },
        { status: 404 }
      );
    }

    const updated: ScheduleItem = { ...existing, ...body };
    await writeFile(SCHEDULES_DIR, id, updated);

    return NextResponse.json({ success: true, schedule: updated });
  } catch (error) {
    console.error('Error updating schedule:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update schedule' },
      { status: 500 }
    );
  }
}
