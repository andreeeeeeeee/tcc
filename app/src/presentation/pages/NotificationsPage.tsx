import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Notification } from "../../domain/types";
import { Alert, Button } from "../components/Ui";
import { useApp } from "../context/AppContext";

export function NotificationsPage() {
  const { notifications, markAsRead, version } = useApp();
  const [items, setItems] = useState<Notification[]>([]);
  const [permission, setPermission] = useState<string>(
    typeof Notification === "undefined"
      ? "unsupported"
      : Notification.permission,
  );

  useEffect(() => {
    let active = true;
    notifications().then((list) => {
      if (active) setItems(list);
    });
    return () => {
      active = false;
    };
  }, [notifications, version]);

  async function allow() {
    if (typeof Notification === "undefined") return;
    const result = await Notification.requestPermission();
    setPermission(result);
  }

  return (
    <section>
      <p className="eyebrow">Para você</p>
      <h1>Avisos</h1>
      <p className="intro">
        Cancelamentos, desistências e vagas que abriram para você.
      </p>
      {permission === "granted" ? (
        <Alert kind="ok">
          Os avisos novos também aparecem como notificação do navegador.
        </Alert>
      ) : null}
      {permission === "default" ? (
        <Button variant="secondary" onClick={allow}>
          Permitir avisos do navegador
        </Button>
      ) : null}
      {permission === "denied" ? (
        <p className="meta">
          O navegador bloqueou as notificações. Elas continuam nesta lista.
        </p>
      ) : null}
      {permission === "unsupported" ? (
        <p className="meta">
          Este ambiente não mostra avisos do sistema. Eles continuam nesta
          lista.
        </p>
      ) : null}
      {items.length === 0 ? (
        <p className="empty">Nenhum aviso por enquanto.</p>
      ) : (
        <div className="panel stack">
          {items.map((item) => {
            const content = (
              <>
                <span>
                  <strong>{title(item.type)}</strong>
                  <span className="meta" style={{ display: "block" }}>
                    {item.message}
                  </span>
                </span>
                {!item.read ? <span className="badge">Nova</span> : null}
              </>
            );
            if (item.matchId == null) {
              return (
                <button
                  key={item.id}
                  className={`notice-item ${item.read ? "" : "unread"}`}
                  type="button"
                  onClick={() => markAsRead(item.id)}
                >
                  {content}
                </button>
              );
            }
            return (
              <Link
                key={item.id}
                className={`notice-item ${item.read ? "" : "unread"}`}
                to={`/matches/${item.matchId}`}
                onClick={() => {
                  if (!item.read) void markAsRead(item.id);
                }}
              >
                {content}
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

function title(type: Notification["type"]) {
  if (type === "match_cancelled") return "Partida cancelada";
  if (type === "spot_available") return "Vaga disponível";
  return "Desistência";
}
