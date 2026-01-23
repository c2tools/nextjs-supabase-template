/**
 * Notes API - Netlify Function
 *
 * CRUD operations for notes using Turso SQLite database via HTTP API.
 *
 * Endpoints:
 * - GET /.netlify/functions/notes - List all notes
 * - POST /.netlify/functions/notes - Create a note (body: { content: string })
 * - DELETE /.netlify/functions/notes?id=X - Delete a note
 */

const TURSO_URL = process.env.TURSO_URL;
const TURSO_TOKEN = process.env.TURSO_TOKEN;

/**
 * Execute a SQL query against Turso database
 */
async function query(sql, args = []) {
  if (!TURSO_URL || !TURSO_TOKEN) {
    throw new Error('TURSO_URL and TURSO_TOKEN environment variables are required');
  }

  const response = await fetch(`${TURSO_URL}/v2/pipeline`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${TURSO_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          type: 'execute',
          stmt: {
            sql,
            args: args.map(a => ({ type: 'text', value: String(a) }))
          }
        },
        { type: 'close' }
      ]
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Turso query failed: ${error}`);
  }

  const data = await response.json();

  if (data.results?.[0]?.type === 'error') {
    throw new Error(data.results[0].error.message);
  }

  return {
    rows: data.results?.[0]?.response?.result?.rows || [],
    columns: data.results?.[0]?.response?.result?.cols || []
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
 * Netlify Function Handler
 */
exports.handler = async (event, context) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  try {
    // Initialize database on first request
    await initDatabase();

    // GET - List all notes
    if (event.httpMethod === 'GET') {
      const result = await query('SELECT * FROM notes ORDER BY created_at DESC');
      const notes = result.rows.map(row => ({
        id: row[0]?.value,
        content: row[1]?.value,
        created_at: row[2]?.value
      }));
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(notes)
      };
    }

    // POST - Create a note
    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const { content } = body;

      if (!content || typeof content !== 'string') {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Content is required' })
        };
      }

      await query('INSERT INTO notes (content) VALUES (?)', [content]);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true })
      };
    }

    // DELETE - Delete a note
    if (event.httpMethod === 'DELETE') {
      const id = event.queryStringParameters?.id;

      if (!id) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'ID is required' })
        };
      }

      await query('DELETE FROM notes WHERE id = ?', [id]);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true })
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
