"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const user = String(data.get("username") ?? "").trim().toLowerCase();
    const pass = String(data.get("password") ?? "");

    if (!user || !pass) {
      setError("Enter your UTD email and password to sign in.");
      return;
    }
    if (user === "rivera@utdallas.edu" && pass === "password123") {
      setError("");
      e.currentTarget.reset();
      router.push("/courses");
    } else {
      setError("That email or password is incorrect. Check both and try again.");
    }
  }

  return (
    <>
      <header className="topbar">
        <span className="logo">E</span>
        <span>EduTech</span>
      </header>

      <main className="login-wrap">
        <section className="card">
          <h1>Welcome to EduTech</h1>
          <p className="sub">
            Explore assignments with student AI usage reports
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="username">UTD email</label>
            <input
              id="username"
              name="username"
              type="email"
              autoComplete="username"
              placeholder="Enter your UTD email"
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
            />

            {error && <p className="error" role="alert">{error}</p>}

            <button type="submit" className="btn btn-primary">Sign in</button>
          </form>
        </section>
      </main>
    </>
  );
}