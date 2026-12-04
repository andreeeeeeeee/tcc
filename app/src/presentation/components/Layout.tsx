import { useLayoutEffect, useRef, type ReactNode } from "react";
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
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const signedIn = Boolean(session);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;

    const place = () => {
      const active = nav.querySelector<HTMLElement>("a.active");
      if (!active) {
        indicator.dataset.visible = "false";
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const rect = active.getBoundingClientRect();
      const x = rect.left - navRect.left - nav.clientLeft;
      const y = rect.top - navRect.top - nav.clientTop;
      indicator.style.width = `${rect.width}px`;
      indicator.style.height = `${rect.height}px`;
      indicator.style.transform = `translate(${x}px, ${y}px)`;
      indicator.dataset.visible = "true";
    };

    place();
    const frame = requestAnimationFrame(() => indicator.classList.add("is-ready"));
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [location.pathname, signedIn]);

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
        <nav className="nav" aria-label="Principal" ref={navRef}>
          <span className="nav-indicator" ref={indicatorRef} aria-hidden="true" />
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
