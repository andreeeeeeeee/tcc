import type { ReactNode } from "react";
import { Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import {
  BellIcon,
  CalendarIcon,
  HomeIcon,
  PlusIcon,
  ProfileIcon,
  SearchIcon,
} from "./Icons";

export function Layout() {
  const { session, unreadCount } = useApp();
  const location = useLocation();
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/" aria-label="Início">
          <span className="brand-icon"><HomeIcon /></span>
        </NavLink>
        {!session ? (
          <NavLink className="button button-secondary" to="/login">
            Entrar
          </NavLink>
        ) : null}
      </header>
      <main className="content" key={location.pathname}>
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
              <NavLink className="nav-create" to="/matches/new">
                {PlusIcon()}Criar
              </NavLink>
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
