import { describe, expect, it } from "vitest";
import { hasErrors, validateCredentials } from "./helpers";

describe("validateCredentials", () => {
  it("acepta credenciales válidas", () => {
    const errors = validateCredentials({
      email: "alex@example.com",
      password: "secreto123",
    });
    expect(hasErrors(errors)).toBe(false);
  });

  it("rechaza emails inválidos", () => {
    expect(
      validateCredentials({ email: "no-email", password: "secreto" }).email,
    ).toBeDefined();
    expect(
      validateCredentials({ email: "a@b", password: "secreto" }).email,
    ).toBeDefined();
    expect(
      validateCredentials({ email: "", password: "secreto" }).email,
    ).toBeDefined();
  });

  it("rechaza contraseñas demasiado cortas", () => {
    const errors = validateCredentials({ email: "a@b.com", password: "123" });
    expect(errors.password).toBeDefined();
    expect(hasErrors(errors)).toBe(true);
  });

  it("ignora espacios alrededor del email", () => {
    const errors = validateCredentials({
      email: "  alex@example.com  ",
      password: "secreto123",
    });
    expect(errors.email).toBeUndefined();
  });
});
