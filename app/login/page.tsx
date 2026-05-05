"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { checkLogin } from "../blog/auth";

export default function LoginPage() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (checkLogin(user.trim(), pass)) {
      localStorage.setItem("blog_user", user.trim());
      router.push("/blog");
    } else {
      setError("Usuario o contraseña incorrectos");
    }
  }

  return (
    <div className="login-wrapper">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1 className="login-title">◈ Blog</h1>
        <p className="login-sub">Inicia sesión para continuar</p>
        <input
          className="input"
          placeholder="Usuario"
          value={user}
          onChange={(e) => setUser(e.target.value)}
          autoComplete="username"
        />
        <input
          className="input"
          type="password"
          placeholder="Contraseña"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          autoComplete="current-password"
        />
        {error && <p className="login-error">{error}</p>}
        <button className="submit-btn" type="submit">Entrar →</button>
        <p className="login-hint">usuarios: <code>alberto/alberto</code> · <code>johan/johan</code></p>
      </form>
    </div>
  );
}