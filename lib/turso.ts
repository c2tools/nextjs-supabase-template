/**
 * Turso Database Helper
 * Uses Turso HTTP API v2/pipeline - no npm packages needed
 */

const TURSO_URL = process.env.TURSO_URL || '';
const TURSO_TOKEN = process.env.TURSO_TOKEN || '';

export interface QueryResult {
  columns: string[];
  rows: any[][];
}

/**
 * Execute SQL query via Turso HTTP API
 */
export async function query(sql: string, args: any[] = []): Promise<QueryResult> {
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

  const result = await response.json();
  const execResult = result.results[0];

  if (execResult.type === 'error') {
    throw new Error(`SQL error: ${execResult.error.message}`);
  }

  return {
    columns: execResult.response.result.cols.map((c: any) => c.name),
    rows: execResult.response.result.rows.map((r: any) => r.map((cell: any) => cell.value))
  };
}

/**
 * Initialize the database schema
 */
export async function initDatabase() {
  await query(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}
