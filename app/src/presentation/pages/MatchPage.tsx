import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  formatLongDate,
  formatTimeRange,
  priceText,
} from "../../domain/format";
import { inviteLinkHref } from "../../domain/inviteLink";
import type { MatchDetail } from "../../domain/types";
import { registrationLabel } from "../../infrastructure/notifications/NotificationListener";
import { Alert, Button, Occupancy } from "../components/Ui";
import { useApp } from "../context/AppContext";

export function MatchPage() {
  const { id } = useParams();
  const {
    session,
    version,
    getMatch,
    join,
    joinWaitlist,
    cancelRegistration,
    cancelMatch,
  } = useApp();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    let active = true;
    setError("");
    getMatch(Number(id))
      .then((detail) => {
        if (active) setMatch(detail);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof Error
              ? failure.message
              : "Partida não encontrada.",
          );
      });
    return () => {
      active = false;
    };
  }, [id, getMatch, version]);

  async function run(action: () => Promise<void>) {
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage("Atualizado.");
      setConfirmLeave(false);
      setConfirmCancel(false);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Não foi possível concluir.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !match) return <Alert>{error}</Alert>;
  if (!match) return <p className="empty loading" role="status">Carregando partida...</p>;

  const full = match.confirmedCount >= match.maxPlayers;
  const cancelled = match.status === "cancelled";
  const badge = cancelled ? "Cancelada" : full ? "Lotada" : "Aberta";
  const badgeClass = cancelled ? "badge badge-cancelled" : full ? "badge badge-full" : "badge";
  const tone = cancelled ? " is-cancelled" : full ? " is-full" : "";
  const canManage =
    session &&
    match.status === "open" &&
    (session.id === match.organizerId || session.role === "admin");
  const groupLink = inviteLinkHref(match.inviteLink);

  return (
    <article>
      <section className={`panel summary${tone}`}>
        <div className="card-header">
          <p className="eyebrow">{match.sportName}</p>
          <span className={badgeClass}>{badge}</span>
        </div>
        <h1>{match.location}</h1>
        <p>
          {formatLongDate(match.date)},{" "}
          {formatTimeRange(match.time, match.endTime)}
        </p>
        <p className="price">{priceText(match)}</p>
        <p className="meta">Organização: {match.organizerName}</p>
        <p className="meta">
          {match.confirmedCount} de {match.maxPlayers} confirmados · mínimo de{" "}
          {match.minPlayers}
        </p>
        <Occupancy
          confirmed={match.confirmedCount}
          max={match.maxPlayers}
          cancelled={cancelled}
        />
        {groupLink ? (
          <p>
            <a className="text-link" href={groupLink} target="_blank" rel="noopener noreferrer">
              Abrir conversa do grupo
            </a>
          </p>
        ) : null}
      </section>
      {match.status === "cancelled" ? (
        <Alert>Esta partida foi cancelada.</Alert>
      ) : null}
      {error ? <Alert>{error}</Alert> : null}
      {message ? <Alert kind="ok">{message}</Alert> : null}

      <div className="actions">
        {!session && match.status === "open" ? (
          <Link
            className="button button-primary button-block"
            to="/login"
            state={{ from: `/matches/${match.id}` }}
          >
            Entrar para participar
          </Link>
        ) : null}
        {session &&
        match.status === "open" &&
        !match.myRegistration &&
        !full ? (
          <Button
            block
            disabled={submitting}
            onClick={() => run(() => join(match.id))}
          >
            Inscrever-me
          </Button>
        ) : null}
        {session && match.status === "open" && !match.myRegistration && full ? (
          <Button
            block
            disabled={submitting}
            onClick={() => run(() => joinWaitlist(match.id))}
          >
            Entrar na suplência
          </Button>
        ) : null}
        {session && match.myRegistration && match.status === "open" ? (
          confirmLeave ? (
            <>
              <Button
                variant="danger"
                block
                disabled={submitting}
                onClick={() => run(() => cancelRegistration(match.id))}
              >
                Confirmar saída
              </Button>
              <Button
                variant="ghost"
                block
                type="button"
                onClick={() => setConfirmLeave(false)}
              >
                Voltar
              </Button>
            </>
          ) : (
            <Button
              variant="secondary"
              block
              onClick={() => setConfirmLeave(true)}
            >
              {match.myRegistration === "waitlist"
                ? "Sair da suplência"
                : "Cancelar inscrição"}
            </Button>
          )
        ) : null}
        {canManage ? (
          confirmCancel ? (
            <>
              <Button
                variant="danger"
                block
                disabled={submitting}
                onClick={() => run(() => cancelMatch(match.id))}
              >
                Confirmar cancelamento da partida
              </Button>
              <Button
                variant="ghost"
                block
                type="button"
                onClick={() => setConfirmCancel(false)}
              >
                Voltar
              </Button>
            </>
          ) : (
            <Button
              variant="danger"
              block
              onClick={() => setConfirmCancel(true)}
            >
              Cancelar partida
            </Button>
          )
        ) : null}
      </div>

      <section className="panel">
        <h2>Participantes</h2>
        {match.participants.length === 0 ? (
          <p className="empty">Ninguém inscrito ainda.</p>
        ) : null}
        <ul className="people-list">
          {match.participants.map((person) => (
            <li key={person.userId}>
              <span>
                {person.name}
                {person.userId === match.organizerId ? " · organizador" : ""}
              </span>
              <span className="badge">{registrationLabel(person.status)}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
