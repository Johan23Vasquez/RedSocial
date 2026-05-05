import Link from "next/link";

export default function Home() {
  return (
    <div className="login-wrapper">
      <div className="login-form">
        <h1 className="login-title">◈ Blog</h1>
        <p className="login-sub">Mini sitio de blog con modelos de caché</p>
        <Link href="/login">
          <button className="submit-btn" style={{ width: "100%" }}>
            Iniciar sesión →
          </button>
        </Link>
      </div>
    </div>
  );
}