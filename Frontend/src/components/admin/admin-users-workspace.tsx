
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";

type UserRow = {
  id: string;
  full_name: string;
  email: string;
  phone_number?: string | null;
  role: "ROLE_ADMIN" | "ROLE_USER" | string;
  created_at?: string;
};

type UserResponse = {
  data: UserRow[];
  total: number;
};

export function AdminUsersWorkspace() {
  const router = useRouter();

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Load users when the workspace opens or refresh is requested.
  useEffect(() => {
    let active = true;

    clientFetch<UserResponse>("users?limit=100&offset=0")
      .then((result) => {
        if (active) {
          setUsers(result.data ?? []);
        }
      })
      .catch((caught: unknown) => {
        if (!active) return;

        if (caught instanceof ApiError && caught.status === 401) {
          router.replace("/login?next=%2Fadmin%2Fusers");
          return;
        }

        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load users.",
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [router, reloadKey]);

  function refreshUsers() {
    setError("");
    setLoading(true);
    setReloadKey((current) => current + 1);
  }

  async function updateRole(
    user: UserRow,
    role: "ROLE_ADMIN" | "ROLE_USER",
  ) {
    if (user.role === role) return;

    const label =
      role === "ROLE_ADMIN" ? "administrator" : "customer";

    if (
      !window.confirm(
        `Change ${user.full_name}'s role to ${label}?`,
      )
    ) {
      return;
    }

    setSavingId(user.id);
    setError("");

    try {
      const updated = await clientFetch<UserRow>(
        `users/${encodeURIComponent(user.id)}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({ role }),
        },
      );

      setUsers((current) =>
        current.map((item) =>
          item.id === user.id
            ? { ...item, ...updated }
            : item,
        ),
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not update user role.",
      );
    } finally {
      setSavingId(null);
    }
  }

  async function deleteUser(user: UserRow) {
    const confirmed = window.confirm(
      `Delete user ${user.full_name}? This cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");

    try {
      await clientFetch(
        `users/${encodeURIComponent(user.id)}`,
        { method: "DELETE" },
      );

      setUsers((current) =>
        current.filter((item) => item.id !== user.id),
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not delete user.",
      );
    }
  }

  const filtered = users.filter((user) =>
    [
      user.full_name,
      user.email,
      user.phone_number,
      user.role,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <section className="admin-workspace">
      <header className="admin-workspace-heading">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>
          <h1>Users</h1>
          <p>
            Review customer accounts and manage administrator access.
          </p>
        </div>

        <span className="admin-workspace-count">
          {users.length} users
        </span>
      </header>

      {error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}

      <div className="admin-toolbar">
        <label className="admin-search">
          <span>Search users</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, email or phone"
          />
        </label>

        <button
          className="button button-secondary"
          type="button"
          onClick={refreshUsers}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {loading ? (
        <div className="admin-panel admin-empty">
          Loading users...
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-panel admin-empty">
          No users found.
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.full_name}</strong>
                    <small>{user.email}</small>
                  </td>

                  <td>{user.phone_number || "—"}</td>

                  <td>
                    <span
                      className={`admin-status ${
                        user.role === "ROLE_ADMIN"
                          ? "status-confirmed"
                          : "status-pending"
                      }`}
                    >
                      {user.role === "ROLE_ADMIN"
                        ? "Administrator"
                        : "Customer"}
                    </span>
                  </td>

                  <td>
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString()
                      : "—"}
                  </td>

                  <td>
                    <div className="admin-row-actions">
                      <select
                        aria-label={`Role for ${user.full_name}`}
                        value={user.role}
                        disabled={savingId === user.id}
                        onChange={(event) =>
                          void updateRole(
                            user,
                            event.target.value as
                              | "ROLE_ADMIN"
                              | "ROLE_USER",
                          )
                        }
                      >
                        <option value="ROLE_USER">
                          Customer
                        </option>
                        <option value="ROLE_ADMIN">
                          Administrator
                        </option>
                      </select>

                      <button
                        type="button"
                        className="danger"
                        onClick={() => void deleteUser(user)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="admin-result-count">
        Showing {filtered.length} of {users.length} users.
      </p>
    </section>
  );
}
