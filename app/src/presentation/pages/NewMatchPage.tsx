import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { todayIso } from "../../domain/format";
import { normalizeInviteLink } from "../../domain/inviteLink";
import {
  recurrenceDates,
  type RecurrenceInterval,
} from "../../domain/recurrence";
import type { PriceType } from "../../domain/types";
import { Alert, Button, Field } from "../components/Ui";
import { useApp } from "../context/AppContext";

export function NewMatchPage() {
  const { sports, createMatch, createRecurringMatch } = useApp();
  const navigate = useNavigate();
  const [sportId, setSportId] = useState(String(sports[0]?.id ?? ""));
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(todayIso());
  const [recurring, setRecurring] = useState(false);
  const [until, setUntil] = useState("");
  const [interval, setInterval] = useState<RecurrenceInterval>("weekly");
  const [time, setTime] = useState("19:00");
  const [endTime, setEndTime] = useState("21:00");
  const [minPlayers, setMinPlayers] = useState("8");
  const [maxPlayers, setMaxPlayers] = useState("10");
  const [priceType, setPriceType] = useState<PriceType>("free");
  const [amount, setAmount] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [joining, setJoining] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!sportId && sports[0]) setSportId(String(sports[0].id));
  }, [sportId, sports]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const value = Number(amount);
    try {
      const payload = {
        sportId: Number(sportId),
        location,
        date,
        time,
        endTime,
        minPlayers: Number(minPlayers),
        maxPlayers: Number(maxPlayers),
        priceType,
        totalPrice: priceType === "variable" ? value : null,
        pricePerPerson: priceType === "fixed" ? value : null,
        inviteLink: normalizeInviteLink(inviteLink),
        joining,
      };
      if (recurring) recurrenceDates(date, until, interval);
      const created = recurring
        ? await createRecurringMatch({ ...payload, until, interval })
        : await createMatch(payload);
      navigate(`/matches/${created.id}`);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Não foi possível criar a partida.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <p className="eyebrow">Organizar</p>
      <h1>Nova partida</h1>
      <p className="intro">
        Defina local, horário, vagas e como o valor será dividido.
      </p>
      <form className="panel panel-brand grid" onSubmit={onSubmit}>
        <Field label="Esporte">
          <select
            value={sportId}
            onChange={(event) => setSportId(event.target.value)}
          >
            {sports.map((sport) => (
              <option key={sport.id} value={sport.id}>
                {sport.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Local">
          <input
            required
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Quadra, ginásio ou endereço"
          />
        </Field>
        <div className="field">
          <div className="field-head">
            <label htmlFor="match-date">
              Data {recurring ? "de início" : ""}
            </label>
            <label className="toggle toggle-inline">
              <span>Recorrente</span>
              <input
                type="checkbox"
                role="switch"
                checked={recurring}
                onChange={(event) => setRecurring(event.target.checked)}
              />
            </label>
          </div>
          <input
            id="match-date"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        {recurring ? (
          <div className="grid grid-two">
            <Field label="Data de fim">
              <input
                type="date"
                required
                value={until}
                onChange={(event) => setUntil(event.target.value)}
              />
            </Field>
            <Field label="Intervalo">
              <select
                value={interval}
                onChange={(event) =>
                  setInterval(event.target.value as RecurrenceInterval)
                }
              >
                <option value="daily">Diário</option>
                <option value="weekly">Semanal</option>
                <option value="biweekly">Quinzenal</option>
                <option value="monthly">Mensal</option>
              </select>
            </Field>
          </div>
        ) : null}
        <div className="grid grid-two">
          <Field label="Início">
            <input
              type="time"
              required
              value={time}
              onChange={(event) => setTime(event.target.value)}
            />
          </Field>
          <Field label="Término">
            <input
              type="time"
              required
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
            />
          </Field>
          <Field label="Mínimo de pessoas">
            <input
              type="number"
              min={1}
              required
              value={minPlayers}
              onChange={(event) => setMinPlayers(event.target.value)}
            />
          </Field>
          <Field label="Máximo de pessoas">
            <input
              type="number"
              min={1}
              required
              value={maxPlayers}
              onChange={(event) => setMaxPlayers(event.target.value)}
            />
          </Field>
        </div>
        <fieldset className="options">
          <legend>Valor</legend>
          <div className="option-row">
            <label className="option">
              <input
                type="radio"
                name="priceType"
                checked={priceType === "free"}
                onChange={() => setPriceType("free")}
              />
              <span>
                <strong>Gratuito</strong>
                <small>Não há custo para participar</small>
              </span>
            </label>
            <label className="option">
              <input
                type="radio"
                name="priceType"
                checked={priceType === "fixed"}
                onChange={() => setPriceType("fixed")}
              />
              <span>
                <strong>Fixo</strong>
                <small>Cada pessoa paga o mesmo valor</small>
              </span>
            </label>
            <label className="option">
              <input
                type="radio"
                name="priceType"
                checked={priceType === "variable"}
                onChange={() => setPriceType("variable")}
              />
              <span>
                <strong>Variável</strong>
                <small>Rateio do custo total</small>
              </span>
            </label>
          </div>
        </fieldset>
        {priceType !== "free" && (
          <Field
            label={
              priceType === "fixed"
                ? "Quanto cada pessoa paga"
                : "Valor total do agendamento"
            }
          >
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </Field>
        )}
        <Field label="Link do grupo" hint="Opcional. Convite de grupo do WhatsApp ou do Telegram.">
          <input
            value={inviteLink}
            onChange={(event) => setInviteLink(event.target.value)}
            placeholder="https://"
          />
        </Field>
        <label className="toggle">
          <span>Vou jogar nesta partida</span>
          <input
            type="checkbox"
            role="switch"
            checked={joining}
            onChange={(event) => setJoining(event.target.checked)}
          />
        </label>
        {error ? <Alert>{error}</Alert> : null}
        <Button type="submit" block disabled={submitting}>
          {submitting ? "Salvando..." : "Publicar partida"}
        </Button>
      </form>
    </section>
  );
}
