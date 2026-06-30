"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { type AuthResult, signIn, signUp } from "@/lib/auth/actions";

type Mode = "login" | "signup";

const COPY = {
  login: {
    heading: "iniciar sesión",
    cta: "entrar",
    pending: "entrando…",
    switchText: "¿No tienes cuenta?",
    switchHref: "/signup",
    switchLink: "Crear una",
  },
  signup: {
    heading: "crear cuenta",
    cta: "crear cuenta",
    pending: "creando…",
    switchText: "¿Ya tienes cuenta?",
    switchHref: "/login",
    switchLink: "Inicia sesión",
  },
} as const;

export function AuthForm({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const [result, setResult] = useState<AuthResult>();
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setResult(undefined);
    startTransition(async () => {
      // En caso de éxito la acción redirige (no devuelve nada).
      const res = await (mode === "login" ? signIn : signUp)(formData);
      if (res) setResult(res);
    });
  };

  return (
    <div className="w-[min(420px,calc(100vw-2rem))]">
      <Link
        href="/"
        className="mb-7 flex items-center justify-center gap-[11px]"
      >
        <span className="grid h-[38px] w-[38px] place-items-center rounded-[9px] border border-line bg-gradient-to-br from-[#1a2535] to-[#0d141d] shadow-[0_0_0_1px_rgba(159,239,0,.15),0_0_20px_var(--neon-glow)]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-neon"
            aria-hidden="true"
          >
            <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
            <path
              d="M9 12l2 2 4-4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="font-mono text-[20px] font-bold tracking-[.04em] text-txt-bright">
          ATEN<span className="text-neon">E</span>A
        </span>
      </Link>

      <form
        onSubmit={onSubmit}
        className="rounded-[14px] border border-line bg-panel p-6"
      >
        <h1 className="mb-5 flex items-center gap-2 font-mono text-[15px] text-txt-bright">
          <span className="text-neon">&gt;</span> {copy.heading}
        </h1>

        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className={labelCls}>
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              // biome-ignore lint/a11y/noAutofocus: foco inicial razonable en una pantalla dedicada de acceso
              autoFocus
              placeholder="tu@email.com"
              className={fieldCls}
            />
            {result?.fields?.email && (
              <p className={errCls}>{result.fields.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className={labelCls}>
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              required
              placeholder="••••••••"
              className={fieldCls}
            />
            {result?.fields?.password && (
              <p className={errCls}>{result.fields.password}</p>
            )}
          </div>

          {result && !result.fields && <p className={errCls}>{result.error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="mt-1 rounded-lg bg-neon px-5 py-[11px] font-mono text-[13px] font-bold text-bg transition-colors hover:bg-[#b4ff1a] disabled:opacity-60"
          >
            {pending ? copy.pending : copy.cta}
          </button>
        </div>
      </form>

      <p className="mt-5 text-center font-mono text-[12px] text-txt-dim">
        {copy.switchText}{" "}
        <Link href={copy.switchHref} className="text-neon hover:underline">
          {copy.switchLink}
        </Link>
      </p>
    </div>
  );
}

const labelCls =
  "mb-[7px] block font-mono text-[11px] uppercase tracking-[.08em] text-txt-dim";
const fieldCls =
  "w-full rounded-lg border border-line bg-bg-2 px-[13px] py-[11px] text-[13.5px] text-txt focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none";
const errCls = "mt-[7px] font-mono text-[11px] text-rose";
