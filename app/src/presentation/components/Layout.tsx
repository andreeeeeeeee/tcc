import type { ReactNode } from "react";
import { NavLink, Outlet, Navigate } from "react-router-dom";
import {
  BellIcon,
  BrandIcon,
  CalendarIcon,
  PlusIcon,
  ProfileIcon,
  SearchIcon,
} from "./Icons";
import { useApp } from "../context/AppContext";

export function Layout() {
  const { session, unreadCount } = useApp();
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/">
          <span className="brand-icon">
            <BrandIcon />
          </span>
          <span>
            <strong>TCC</strong>
            <span>Partidas em Rio Grande</span>
          </span>
        </NavLink>
        {!session ? <NavLink to="/login">Entrar</NavLink> : null}
      </header>
      <main className="content">
        <Outlet />
      </main>
      {session ? (
        <nav className="nav" aria-label="Principal">
          <ul>
            <li>
              <NavLink to="/" end>
                {SearchIcon()}Buscar
              </NavLink>
            </li>
            <li>
              <NavLink to="/calendar">{CalendarIcon()}Calendário</NavLink>
            </li>
            <li>
              <NavLink to="/matches/new">{PlusIcon()}Criar</NavLink>
            </li>
            <li>
              <NavLink to="/notifications">
                {BellIcon()}Avisos
                {unreadCount > 0 ? (
                  <span className="count">{unreadCount}</span>
                ) : null}
              </NavLink>
            </li>
            <li>
              <NavLink to="/profile">{ProfileIcon()}Perfil</NavLink>
            </li>
          </ul>
        </nav>
      ) : null}
    </div>
  );
}

export function PrivateRoute({ children }: { children: ReactNode }) {
  const { session } = useApp();
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { session } = useApp();
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
