import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { cityLabel } from "../../infrastructure/notifications/NotificationListener";
import { Alert, Button, Field } from "../components/Ui";
import { useApp } from "../context/AppContext";

export function SignUpPage() {
  const { session, cities, signUp } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cityId, setCityId] = useState(String(cities[0]?.id ?? ""));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!cityId && cities[0]) setCityId(String(cities[0].id));
  }, [cityId, cities]);

  if (session) return <Navigate to="/" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await signUp({ name, phone, email, password, cityId: Number(cityId) });
      navigate("/");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Não foi possível cadastrar.",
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
            <h1>Criar conta</h1>
          </div>
        </div>
        <p className="intro">
          Nome, celular, e-mail, senha e cidade. A conta já entra no aplicativo.
        </p>
        <form className="grid" onSubmit={onSubmit}>
          <Field label="Nome">
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <Field label="Celular">
            <input
              required
              inputMode="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="53999999999"
            />
          </Field>
          <Field label="E-mail">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Senha" hint="Pelo menos 6 caracteres.">
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <Field label="Cidade">
            <select
              required
              value={cityId}
              onChange={(event) => setCityId(event.target.value)}
            >
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {cityLabel(city)}
                </option>
              ))}
            </select>
          </Field>
          {error ? <Alert>{error}</Alert> : null}
          <Button type="submit" block disabled={submitting}>
            {submitting ? "Salvando..." : "Cadastrar"}
          </Button>
        </form>
        <p className="meta auth-switch">
          Já tem conta? <Link to="/login">Entrar</Link>
        </p>
      </div>
    </section>
  );
}
