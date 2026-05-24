import LoginForm from "./LoginForm";

export const metadata = {
  title: "Autentificare · lemnecolea admin",
};

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  const from = sp?.from || "/admin";

  return (
    <div className="admin-login-shell">
      <div className="admin-login-grain" aria-hidden="true" />
      <div className="admin-login-card">
        <div className="admin-login-mark">
          <span className="mark-glyph" aria-hidden="true">
            ✦
          </span>
          <div>
            <p className="mark-eyebrow">lemnecolea</p>
            <p className="mark-title">Panou administrator</p>
          </div>
        </div>

        <div className="admin-login-intro">
          <h1>Bun&nbsp;venit.</h1>
          <p>
            Introduceți credențialele pentru a accesa tabloul de comandă —
            produse, comenzi și statistici, toate într-un singur loc.
          </p>
        </div>

        <LoginForm from={from} />

        <footer className="admin-login-foot">
          <span>© {new Date().getFullYear()} lemnecolea</span>
          <span>v 1.0 · Editorial Edition</span>
        </footer>
      </div>

      <aside className="admin-login-aside" aria-hidden="true">
        <div className="aside-rule" />
        <p className="aside-quote">
          „Lemnul povestește. Noi îl ascultăm.”
        </p>
        <p className="aside-attrib">— atelier lemnecolea</p>
      </aside>
    </div>
  );
}
