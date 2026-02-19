import { useEffect, useState } from "react";

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
}

const API_URL = import.meta.env.VITE_API_URL || "";

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function fetchTodos() {
    try {
      const res = await fetch(`${API_URL}/todos`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTodos(await res.json());
      setError(null);
    } catch (e) {
      setError(`Failed to load todos: ${e}`);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  async function createTodo(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch(`${API_URL}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setNewTitle("");
      fetchTodos();
    } catch (e) {
      setError(`Failed to create todo: ${e}`);
    }
  }

  async function toggleTodo(id: string, completed: boolean) {
    try {
      await fetch(`${API_URL}/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !completed }),
      });
      fetchTodos();
    } catch (e) {
      setError(`Failed to update todo: ${e}`);
    }
  }

  async function deleteTodo(id: string) {
    try {
      await fetch(`${API_URL}/todos/${id}`, { method: "DELETE" });
      fetchTodos();
    } catch (e) {
      setError(`Failed to delete todo: ${e}`);
    }
  }

  return (
    <div className="container">
      <h1>devenv-demo Todos</h1>

      {error && <div className="error">{error}</div>}

      <form onSubmit={createTodo} className="add-form">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What needs to be done?"
          autoFocus
        />
        <button type="submit">Add</button>
      </form>

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={todo.completed ? "completed" : ""}>
            <label>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id, todo.completed)}
              />
              <span>{todo.title}</span>
            </label>
            <button className="delete" onClick={() => deleteTodo(todo.id)}>
              &times;
            </button>
          </li>
        ))}
      </ul>

      {todos.length === 0 && !error && <p className="empty">No todos yet. Add one above!</p>}
    </div>
  );
}
