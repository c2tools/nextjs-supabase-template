'use client';

import { useState, useEffect } from 'react';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { Trash2, Plus, Database } from 'lucide-react';

interface Note {
  id: number;
  content: string;
  created_at: string;
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch notes on mount
  useEffect(() => {
    fetchNotes();
  }, []);

  async function fetchNotes() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/.netlify/functions/notes');
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch notes');
      }

      setNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notes');
    } finally {
      setLoading(false);
    }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const res = await fetch('/.netlify/functions/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newNote }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add note');
      }

      setNewNote('');
      fetchNotes();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add note');
    }
  }

  async function deleteNote(id: number) {
    try {
      const res = await fetch(`/.netlify/functions/notes?id=${id}`, { method: 'DELETE' });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete note');
      }

      fetchNotes();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note');
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col items-center">
        {/* Header */}
        <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16">
          <div className="w-full max-w-2xl flex justify-between items-center p-3 px-5 text-sm">
            <div className="flex gap-2 items-center font-semibold">
              <Database className="h-5 w-5" />
              <span>Notes App</span>
            </div>
            <ThemeSwitcher />
          </div>
        </nav>

        {/* Content */}
        <div className="flex-1 flex flex-col w-full max-w-2xl p-5 gap-6">
          <div className="text-center py-8">
            <h1 className="text-3xl font-bold mb-2">Notes App</h1>
            <p className="text-muted-foreground">
              A simple notes app with database support
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Add note form */}
          <form onSubmit={addNote} className="flex gap-2">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Write a new note..."
              className="flex-1 px-4 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          {/* Notes list */}
          <div className="flex flex-col gap-3">
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading notes...
              </div>
            ) : notes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No notes yet. Add your first note above!
              </div>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="flex items-center justify-between p-4 border rounded-lg bg-card"
                >
                  <div className="flex-1">
                    <p className="text-foreground">{note.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(note.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    title="Delete note"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="w-full flex items-center justify-center border-t text-center text-xs gap-8 py-8">
          <p className="text-muted-foreground">
            Powered by{' '}
            <a
              href="https://rebyte.ai"
              target="_blank"
              className="font-bold hover:underline"
              rel="noreferrer"
            >
              rebyte.ai
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
