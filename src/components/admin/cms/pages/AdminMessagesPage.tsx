"use client";

import { useEffect, useState } from "react";
import { AdminApiError, adminJson, adminVoid } from "@/components/admin/cms/admin-fetch";
import { AdminPageHeader } from "@/components/admin/cms/AdminPageHeader";

type Message = {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const data = await adminJson<Message[]>("/api/contact/messages");
    setMessages(data);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial admin fetch
    void reload().catch((err) =>
      setError(err instanceof AdminApiError ? err.message : "Load failed"),
    );
  }, []);

  async function toggleRead(message: Message) {
    await adminJson(`/api/contact/messages/${message.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isRead: !message.isRead }),
    });
    await reload();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this message?")) {
      return;
    }
    await adminVoid(`/api/contact/messages/${id}`, { method: "DELETE" });
    await reload();
  }

  return (
    <>
      <AdminPageHeader title="Messages" subtitle="Inbound contact form submissions." />
      {error ? <p className="admin-alert admin-alert--error">{error}</p> : null}
      <section className="admin-card">
        {messages.length === 0 ? (
          <p className="admin-empty">No messages yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Message</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {messages.map((message) => (
                <tr key={message.id}>
                  <td>
                    <strong>{message.name}</strong>
                    <br />
                    {message.email}
                    <br />
                    <span style={{ color: "#9ba8b6" }}>
                      {new Date(message.createdAt).toLocaleString()}
                    </span>
                  </td>
                  <td>
                    {!message.isRead ? (
                      <span style={{ color: "#5ab6ff" }}>Unread — </span>
                    ) : null}
                    {message.message}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn"
                      onClick={() => void toggleRead(message)}
                    >
                      {message.isRead ? "Mark unread" : "Mark read"}
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger"
                      onClick={() => void remove(message.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}