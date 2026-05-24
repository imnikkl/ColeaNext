"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";

export default function LoginForm({ from }) {
  const [state, formAction, pending] = useActionState(loginAction, {});

  return (
    <form action={formAction} className="admin-login-form" noValidate>
      <input type="hidden" name="from" value={from} />

      <label className="admin-field">
        <span className="admin-field-label">Utilizator</span>
        <input
          name="username"
          type="text"
          autoComplete="username"
          defaultValue="admin"
          required
          className="admin-input"
        />
      </label>

      <label className="admin-field">
        <span className="admin-field-label">Parolă</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="admin-input"
        />
      </label>

      {state?.error && (
        <div className="admin-alert admin-alert-error" role="alert">
          {state.error}
        </div>
      )}

      <button type="submit" className="admin-btn admin-btn-primary" disabled={pending}>
        {pending ? (
          <span className="admin-btn-pending">
            <span className="admin-spinner" aria-hidden="true" />
            Se autentifică…
          </span>
        ) : (
          <>
            Intră în panou
            <span aria-hidden="true" className="admin-btn-arrow">
              →
            </span>
          </>
        )}
      </button>

      <p className="admin-login-hint">
        Implicit:&nbsp;
        <code>admin</code> / <code>admin123</code>
      </p>
    </form>
  );
}
