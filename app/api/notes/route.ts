import { NextRequest, NextResponse } from "next/server";

/**
 * Notes API - Next.js Route Handler
 *
 * CRUD operations for notes using Turso SQLite database via HTTP API.
 *
 * Endpoints:
 * - GET /api/notes - List all notes
 * - POST /api/notes - Create a note (body: { content: string })
 * - DELETE /api/notes?id=X - Delete a note
 */

// Force dynamic rendering for all API routes
export const dynamic = "force-dynamic";

const TURSO_URL = process.env.TURSO_URL;
const TURSO_TOKEN = process.env.TURSO_TOKEN;

interface TursoRow {
  value: string | number;
}

/**
 * Execute a SQL query against Turso database
 */
async function query(sql: string, args: (string | number)[] = []) {
  if (!TURSO_URL || !TURSO_TOKEN) {
    throw new Error(
      "TURSO_URL and TURSO_TOKEN environment variables are required"
    );
  }

  const response = await fetch(`${TURSO_URL}/v2/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TURSO_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requests: [
        {
          type: "execute",
          stmt: {
            sql,
            args: args.map((a) => ({ type: "text", value: String(a) })),
          },
        },
        { type: "close" },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Turso query failed: ${error}`);
  }

  const data = await response.json();

  if (data.results?.[0]?.type === "error") {
    throw new Error(data.results[0].error.message);
  }

  return {
    rows: (data.results?.[0]?.response?.result?.rows || []) as TursoRow[][],
    columns: data.results?.[0]?.response?.result?.cols || [],
  };
}

/**
 * Initialize database table
 */
async function initDatabase() {
  await query(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

/**
 * GET /api/notes - List all notes
 */
export async function GET() {
  try {
    await initDatabase();

    const result = await query("SELECT * FROM notes ORDER BY created_at DESC");
    const notes = result.rows.map((row) => ({
      id: row[0]?.value,
      content: row[1]?.value,
      created_at: row[2]?.value,
    }));

    return NextResponse.json(notes);
  } catch (error) {
    console.error("GET error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch notes" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/notes - Create a note
 */
export async function POST(request: NextRequest) {
  try {
    await initDatabase();

    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    await query("INSERT INTO notes (content) VALUES (?)", [content]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create note" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/notes?id=X - Delete a note
 */
export async function DELETE(request: NextRequest) {
  try {
    await initDatabase();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    await query("DELETE FROM notes WHERE id = ?", [id]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete note" },
      { status: 500 }
    );
  }
}
