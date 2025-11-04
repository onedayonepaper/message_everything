import { NextResponse } from 'next/server';
import { readAllFiles, writeFile, deleteFile } from '@/lib/fileStorage';
import { TodoItem } from '@/types';

const TODOS_DIR = 'todos';

// GET: Fetch all todos
export async function GET() {
  try {
    const todos = await readAllFiles<TodoItem>(TODOS_DIR);
    return NextResponse.json({ success: true, todos });
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch todos' },
      { status: 500 }
    );
  }
}

// POST: Create a new todo
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const newTodo: TodoItem = {
      id: `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: body.title,
      description: body.description,
      priority: body.priority || 'medium',
      status: body.status || 'pending',
      dueDate: body.dueDate,
      tags: body.tags || [],
      createdAt: new Date().toISOString(),
      completedAt: body.completedAt,
    };

    await writeFile(TODOS_DIR, newTodo.id, newTodo);

    return NextResponse.json({ success: true, todo: newTodo });
  } catch (error) {
    console.error('Error creating todo:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create todo' },
      { status: 500 }
    );
  }
}

// DELETE: Delete a todo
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

    await deleteFile(TODOS_DIR, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete todo' },
      { status: 500 }
    );
  }
}

// PATCH: Update a todo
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
    const todos = await readAllFiles<TodoItem>(TODOS_DIR);
    const existing = todos.find(t => t.id === id);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Todo not found' },
        { status: 404 }
      );
    }

    const updated: TodoItem = { ...existing, ...body };
    await writeFile(TODOS_DIR, id, updated);

    return NextResponse.json({ success: true, todo: updated });
  } catch (error) {
    console.error('Error updating todo:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update todo' },
      { status: 500 }
    );
  }
}
