import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Button, Field } from "../components/Ui";
import { useApp } from "../context/AppContext";

// const ACCOUNTS = [
//   { name: "Ana Costa", email: "ana@email.com" },
//   { name: "Bruno Lima", email: "bruno@email.com" },
//   { name: "Marina Admin", email: "admin@email.com" },
// ];

export function LoginPage() {
  const { session, signIn } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = (location.state as { from?: string } | null)?.from ?? "/";
  const [email, setEmail] = useState("ana@email.com");
  const [password, setPassword] = useState("senha123");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (session) return <Navigate to="/" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await signIn(email, password);
      navigate(destination);
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Não foi possível entrar.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth">
      <div className="panel panel-brand">
        <div className="auth-brand">
          <span className="brand-icon">{/* <BrandIcon /> */}</span>
          <div>
            <p className="eyebrow">Partidas em Rio Grande</p>
            <h1>Entrar</h1>
          </div>
        </div>
        <p className="intro">
          Use uma conta de demonstração. A senha de todas é senha123.
        </p>
        {/* <div className="chips">
          {ACCOUNTS.map((account) => (
            <button
              key={account.email}
              className={`chip${email === account.email ? " chip-active" : ""}`}
              type="button"
              aria-pressed={email === account.email}
              onClick={() => {
                setEmail(account.email);
                setPassword("senha123");
              }}
            >
              {account.name}
            </button>
          ))}
        </div> */}
        <form className="grid" onSubmit={onSubmit}>
          <Field label="E-mail">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Senha">
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          {error ? <Alert>{error}</Alert> : null}
          <Button type="submit" block disabled={submitting}>
            {submitting ? "Entrando..." : "Entrar"}
          </Button>
        </form>
        <p className="meta auth-switch">
          Não tem conta? <Link to="/sign-up">Cadastre-se</Link>
        </p>
      </div>
    </section>
  );
}
