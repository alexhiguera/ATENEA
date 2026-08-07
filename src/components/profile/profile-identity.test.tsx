import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProfileIdentity } from "./profile-identity";

const updateUsername = vi.fn(async (_formData: FormData) => ({
  ok: true as const,
}));
const regenerateAvatar = vi.fn(async () => ({ ok: true as const }));

vi.mock("@/lib/profile/actions", () => ({
  updateUsername: (fd: FormData) => updateUsername(fd),
  clearUsername: vi.fn(async () => ({ ok: true })),
  regenerateAvatar: () => regenerateAvatar(),
}));

const EMAIL = "alex@correo.com";
const SEED = "5f3a9c21";

function renderIdentity(username: string | null = null) {
  return render(
    <ProfileIdentity
      username={username}
      avatarSeed={SEED}
      email={EMAIL}
      memberSince="7 de agosto de 2026"
    />,
  );
}

describe("ProfileIdentity", () => {
  it("muestra el email mientras no haya nombre elegido", () => {
    renderIdentity();
    expect(screen.getByText(EMAIL)).toBeInTheDocument();
    expect(screen.getByText(/aún no has elegido nombre/i)).toBeInTheDocument();
  });

  // La regla clave: elegir nombre no borra el email, solo lo baja de rango.
  it("con nombre elegido lo pone en primer plano y conserva el email", () => {
    renderIdentity("alex");
    expect(screen.getByText("@alex")).toBeInTheDocument();
    expect(screen.getByText(new RegExp(EMAIL))).toBeInTheDocument();
    expect(
      screen.queryByText(/aún no has elegido nombre/i),
    ).not.toBeInTheDocument();
  });

  it("al tocar el nombre entra en edición", async () => {
    const user = userEvent.setup();
    renderIdentity();

    await user.click(screen.getByText(EMAIL));
    expect(screen.getByLabelText("Nombre de usuario")).toBeInTheDocument();
  });

  it("valida en cliente antes de llamar al servidor", async () => {
    const user = userEvent.setup();
    updateUsername.mockClear();
    renderIdentity();

    await user.click(screen.getByText(EMAIL));
    await user.type(screen.getByLabelText("Nombre de usuario"), "ab");
    await user.click(screen.getByRole("button", { name: "guardar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Mínimo 3 caracteres.",
    );
    expect(updateUsername).not.toHaveBeenCalled();
  });

  // El avatar se sortea, no se sube: no hay selector de archivos en la página.
  it("pinta el avatar generado y no ofrece subir imágenes", () => {
    renderIdentity("alex");
    expect(
      screen.getByRole("img", { name: "Avatar generado" }),
    ).toBeInTheDocument();
    expect(document.querySelector('input[type="file"]')).toBeNull();
  });

  it("al tocar el avatar pide otro al servidor", async () => {
    const user = userEvent.setup();
    regenerateAvatar.mockClear();
    renderIdentity("alex");

    await user.click(
      screen.getByRole("button", { name: "Generar otro avatar" }),
    );
    expect(regenerateAvatar).toHaveBeenCalledTimes(1);
  });
});
