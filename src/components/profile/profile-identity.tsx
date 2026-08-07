"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  clearUsername,
  regenerateAvatar,
  updateUsername,
} from "@/lib/profile/actions";
import {
  displayName,
  USERNAME_MAX,
  validateUsername,
} from "@/lib/profile/helpers";
import { PixelAvatar } from "./pixel-avatar";

type Props = {
  username: string | null;
  avatarSeed: string;
  email: string | null;
  memberSince: string;
};

/**
 * Identidad del perfil: avatar generado y nombre de usuario, ambos editables.
 *
 * El email nunca se sustituye. Mientras no haya nombre elegido es lo que se
 * muestra en grande; al elegir uno, pasa a segunda línea pero sigue ahí.
 */
export function ProfileIdentity({
  username,
  avatarSeed,
  email,
  memberSince,
}: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(username ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const name = displayName(username, email);
  const hasUsername = username !== null;

  // Foco al entrar en edición. Se hace aquí y no con `autoFocus` porque eso
  // roba el foco al cargar la página; esto solo responde a una acción del
  // usuario, que es cuando mover el foco es correcto.
  useEffect(() => {
    if (editing) nameRef.current?.focus();
  }, [editing]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const localError = validateUsername(value);
    if (localError) {
      setError(localError);
      return;
    }
    const formData = new FormData();
    formData.set("username", value);
    startTransition(async () => {
      const result = await updateUsername(formData);
      if (result.ok) {
        setEditing(false);
        setError(null);
      } else {
        setError(result.error);
      }
    });
  };

  const onRemoveName = () => {
    startTransition(async () => {
      const result = await clearUsername();
      if (result.ok) {
        setValue("");
        setEditing(false);
        setError(null);
      } else {
        setError(result.error);
      }
    });
  };

  const onRegenerate = () => {
    startTransition(async () => {
      const result = await regenerateAvatar();
      if (!result.ok) setError(result.error);
    });
  };

  return (
    <header className="mb-5">
      <div className="flex items-center gap-4">
        {/* Tocar el avatar sortea otro. No hay imágenes que subir. */}
        <button
          type="button"
          onClick={onRegenerate}
          disabled={pending}
          aria-label="Generar otro avatar"
          className="group relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-line shadow-[0_0_0_1px_rgba(159,239,0,.15),0_0_24px_var(--neon-glow)] transition-transform active:scale-95 disabled:opacity-60 motion-reduce:transition-none"
        >
          <PixelAvatar seed={avatarSeed} size={64} />
          <span className="absolute inset-0 grid place-items-center bg-[rgba(5,8,13,.72)] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-neon"
              aria-hidden="true"
            >
              <path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8" />
              <path d="M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16" />
            </svg>
          </span>
        </button>

        <div className="min-w-0 flex-1">
          {editing ? (
            <form onSubmit={onSubmit} className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[16px] text-txt-mute">@</span>
                <input
                  ref={nameRef}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  maxLength={USERNAME_MAX}
                  aria-label="Nombre de usuario"
                  placeholder="tu-nombre"
                  className="min-w-0 flex-1 rounded-lg border border-line bg-bg-2 px-3 py-2 font-mono text-[16px] text-txt focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none md:text-[14px]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={pending}
                  className="min-h-[38px] rounded-lg bg-neon px-4 font-mono text-[12.5px] font-bold text-bg disabled:opacity-60"
                >
                  {pending ? "guardando…" : "guardar"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setValue(username ?? "");
                    setError(null);
                  }}
                  className="min-h-[38px] rounded-lg border border-line px-4 font-mono text-[12.5px] text-txt-dim hover:text-txt"
                >
                  cancelar
                </button>
                {hasUsername && (
                  <button
                    type="button"
                    onClick={onRemoveName}
                    disabled={pending}
                    className="min-h-[38px] rounded-lg px-3 font-mono text-[12.5px] text-txt-mute hover:text-rose disabled:opacity-60"
                  >
                    quitar nombre
                  </button>
                )}
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="group block w-full text-left"
            >
              <span className="flex items-center gap-2">
                <span className="truncate text-[19px] font-semibold leading-tight text-txt-bright md:text-[22px]">
                  {hasUsername ? `@${name}` : name}
                </span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="shrink-0 text-txt-mute transition-colors group-hover:text-neon"
                  aria-hidden="true"
                >
                  <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                </svg>
              </span>
              {/* El email sigue ahí aunque haya nombre: no se sustituye. */}
              <span className="mt-[3px] block truncate font-mono text-[11.5px] text-txt-mute">
                {hasUsername && email ? `${email} · ` : ""}
                miembro desde {memberSince}
              </span>
            </button>
          )}
        </div>
      </div>

      {!hasUsername && !editing && (
        <p className="mt-3 rounded-[10px] border border-line bg-panel px-3 py-2 font-mono text-[11.5px] text-txt-dim">
          {
            "// aún no has elegido nombre de usuario — toca tu email para ponerlo"
          }
        </p>
      )}

      {error && (
        <p className="mt-3 font-mono text-[12px] text-rose" role="alert">
          {error}
        </p>
      )}
    </header>
  );
}
