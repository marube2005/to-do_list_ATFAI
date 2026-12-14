import { useEffect, useState, useCallback } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
    const { user, logout } = useAuth();
    const [lists, setLists] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [loadingLists, setLoadingLists] = useState(true);
    const [error, setError] = useState("");

    const selected = lists.find((l) => l.id === selectedId) || null;

    const refresh = useCallback(async () => {
        try {
            const res = await api.get("/api/lists");
            setLists(res.data);
        } catch (err) {
            setError("Failed to load lists.");
        } finally {
            setLoadingLists(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    async function createList() {
        const name = prompt("List name?");
        if (!name || !name.trim()) return;
        try {
            const res = await api.post("/api/lists", { name: name.trim() });
            setLists((prev) => [...prev, res.data]);
            setSelectedId(res.data.id);
        } catch {
            setError("Could not create list.");
        }
    }

    async function renameList(list) {
        const name = prompt("New name?", list.name);
        if (!name || !name.trim() || name.trim() === list.name) return;
        try {
            const res = await api.patch(`/api/lists/${list.id}`, { name: name.trim() });
            setLists((prev) => prev.map((l) => (l.id === list.id ? res.data : l)));
        } catch {
            setError("Could not rename list.");
        }
    }

    async function deleteList(list) {
        if (!window.confirm(`Delete "${list.name}" and all its items?`)) return;
        try {
            await api.delete(`/api/lists/${list.id}`);
            setLists((prev) => prev.filter((l) => l.id !== list.id));
            if (selectedId === list.id) setSelectedId(null);
        } catch {
            setError("Could not delete list.");
        }
    }

    async function addItem(text) {
        if (!selected) return;
        try {
            const res = await api.post(`/api/lists/${selected.id}/items`, { text });
            setLists((prev) =>
                prev.map((l) =>
                    l.id === selected.id
                        ? {
                            ...l,
                            items: [...l.items, res.data],
                            open_count: l.open_count + (res.data.done ? 0 : 1),
                        }
                        : l
                )
            );
        } catch {
            setError("Could not add item.");
        }
    }

    async function updateItem(itemId, patch) {
        if (!selected) return;
        try {
            const res = await api.patch(`/api/lists/${selected.id}/items/${itemId}`, patch);
            setLists((prev) =>
                prev.map((l) => {
                    if (l.id !== selected.id) return l;
                    const items = l.items.map((i) => (i.id === itemId ? res.data : i));
                    return {
                        ...l,
                        items,
                        open_count: items.filter((i) => !i.done).length,
                    };
                })
            );
        } catch {
            setError("Could not update item.");
        }
    }

    async function deleteItem(itemId) {
        if (!selected) return;
        try {
            await api.delete(`/api/lists/${selected.id}/items/${itemId}`);
            setLists((prev) =>
                prev.map((l) => {
                    if (l.id !== selected.id) return l;
                    const items = l.items.filter((i) => i.id !== itemId);
                    return {
                        ...l,
                        items,
                        open_count: items.filter((i) => !i.done).length,
                    };
                })
            );
        } catch {
            setError("Could not delete item.");
        }
    }

    return (
        <div className="dashboard">
            <header className="topbar">
                <strong>To-Do</strong>
                <span className="muted">{user?.email}</span>
                <button onClick={logout}>Log out</button>
            </header>

            {error && (
                <div className="error banner" role="alert">
                    {error} <button onClick={() => setError("")}>×</button>
                </div>
            )}

            <div className="layout">
                <aside className="sidebar">
                    <div className="sidebar-head">
                        <h2>Lists</h2>
                        <button onClick={createList}>+ New</button>
                    </div>

                    {loadingLists ? (
                        <p className="muted">Loading…</p>
                    ) : lists.length === 0 ? (
                        <p className="muted">No lists yet. Create one →</p>
                    ) : (
                        <ul>
                            {lists.map((l) => (
                                <li
                                    key={l.id}
                                    className={l.id === selectedId ? "active" : ""}
                                    onClick={() => setSelectedId(l.id)}
                                >
                                    <span className="list-name">{l.name}</span>
                                    <span className="badge">{l.open_count}</span>
                                    <button
                                        className="icon"
                                        title="Rename"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            renameList(l);
                                        }}
                                    >
                                        ✎
                                    </button>
                                    <button
                                        className="icon danger"
                                        title="Delete"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteList(l);
                                        }}
                                    >
                                        🗑
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </aside>

                <main className="main">
                    {!selected ? (
                        <p className="muted empty">Select or create a list</p>
                    ) : (
                        <>
                            <h2>
                                {selected.name}{" "}
                                <span className="muted small">
                                    ({selected.open_count} open)
                                </span>
                            </h2>

                            <ItemInput onAdd={addItem} />

                            {selected.items.length === 0 ? (
                                <p className="muted">No items yet.</p>
                            ) : (
                                <ul className="items">
                                    {selected.items.map((it) => (
                                        <ItemRow
                                            key={it.id}
                                            item={it}
                                            onToggle={() => updateItem(it.id, { done: !it.done })}
                                            onEdit={(text) => updateItem(it.id, { text })}
                                            onDelete={() => deleteItem(it.id)}
                                        />
                                    ))}
                                </ul>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

function ItemInput({ onAdd }) {
    const [text, setText] = useState("");
    function submit(e) {
        e.preventDefault();
        const t = text.trim();
        if (!t) return;
        onAdd(t);
        setText("");
    }
    return (
        <form className="item-input" onSubmit={submit}>
            <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Add an item…"
            />
            <button type="submit">Add</button>
        </form>
    );
}

function ItemRow({ item, onToggle, onEdit, onDelete }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(item.text);

    function save() {
        const t = draft.trim();
        if (t && t !== item.text) onEdit(t);
        setEditing(false);
    }

    return (
        <li className={`item ${item.done ? "done" : ""}`}>
            <input
                type="checkbox"
                checked={item.done}
                onChange={onToggle}
                aria-label={`Mark "${item.text}" as ${item.done ? "not done" : "done"}`}
            />

            {editing ? (
                <input
                    className="edit"
                    value={draft}
                    autoFocus
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={save}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") save();
                        if (e.key === "Escape") {
                            setDraft(item.text);
                            setEditing(false);
                        }
                    }}
                />
            ) : (
                <span
                    className="text"
                    onDoubleClick={() => {
                        setDraft(item.text);
                        setEditing(true);
                    }}
                    title="Double-click to edit"
                >
                    {item.text}
                </span>
            )}

            {!editing && (
                <button className="icon" onClick={() => { setDraft(item.text); setEditing(true); }} title="Edit">
                    ✎
                </button>
            )}
            <button className="icon danger" onClick={onDelete} title="Delete">
                🗑
            </button>
        </li>
    );
}