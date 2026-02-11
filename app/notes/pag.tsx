"use client";

import { useEffect, useState, FormEvent } from "react";
import { useSession, signOut } from "next-auth/react";

interface Note {
  _id: string;
  title: string;
  content: string;
}

export default function NotesPage() {
  const { data: session, status } = useSession();
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function fetchNotes() {
    const res = await fetch("/api/notes");
    if (res.ok) {
      const data = await res.json();
      setNotes(data);
    }
  }

  // Fetch notes when mounted
  useEffect(() => {
    if (status === "authenticated") {
      (async () => {
        await fetchNotes();
      })();
    }
  }, [status]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });

    setLoading(false);

    if (res.ok) {
      setTitle("");
      setContent("");
      await fetchNotes();
    } else {
      alert("Error creating note");
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/notes/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n._id !== id));
    }
  }

  if (status === "loading") return <p>Loading...</p>;
  if (status === "unauthenticated") return <p>Not logged in</p>;

  return (
    <div style={{ padding: 24 }}>
      <h1>Your Notes</h1>
      <p>Logged in as {session?.user?.email}</p>
      <button onClick={() => signOut({ callbackUrl: "/auth/login" })}>
        Logout
      </button>

      <h2>Create Note</h2>
      <form onSubmit={handleCreate}>
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <br />
        <textarea
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <br />
        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Add Note"}
        </button>
      </form>

      <h2>Existing Notes</h2>
      <ul>
        {notes.map((note) => (
          <li key={note._id} style={{ border: "1px solid #ccc", margin: 8, padding: 8 }}>
            <h3>{note.title}</h3>
            <p>{note.content}</p>
            <button onClick={() => handleDelete(note._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
