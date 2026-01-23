import { NextRequest, NextResponse } from 'next/server';
import { query, initDatabase } from '@/lib/turso';

// GET /api/notes - List all notes
export async function GET() {
  try {
    await initDatabase();
    const result = await query('SELECT * FROM notes ORDER BY created_at DESC');

    const notes = result.rows.map(row => ({
      id: row[0],
      content: row[1],
      created_at: row[2]
    }));

    return NextResponse.json(notes);
  } catch (error) {
    console.error('Failed to fetch notes:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch notes' },
      { status: 500 }
    );
  }
}

// POST /api/notes - Create a new note
export async function POST(request: NextRequest) {
  try {
    const { content } = await request.json();

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    await initDatabase();
    await query('INSERT INTO notes (content) VALUES (?)', [content]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to create note:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create note' },
      { status: 500 }
    );
  }
}

// DELETE /api/notes - Delete a note
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
      );
    }

    await query('DELETE FROM notes WHERE id = ?', [id]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete note:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete note' },
      { status: 500 }
    );
  }
}
