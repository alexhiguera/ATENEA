import { describe, expect, it } from "vitest";
import { displayName, normalizeUsername, validateUsername } from "./helpers";

describe("normalizeUsername", () => {
  it("recorta espacios y pasa a minúsculas (la unicidad no distingue caja)", () => {
    expect(normalizeUsername("  AlexH  ")).toBe("alexh");
  });
});

describe("validateUsername", () => {
  it("acepta nombres válidos", () => {
    expect(validateUsername("alex")).toBeNull();
    expect(validateUsername("alex_higuera")).toBeNull();
    expect(validateUsername("a1-b2_c3")).toBeNull();
    // Se normaliza antes de validar, así que las mayúsculas no molestan.
    expect(validateUsername("AlexH")).toBeNull();
  });

  it("exige longitud mínima y máxima", () => {
    expect(validateUsername("ab")).toBe("Mínimo 3 caracteres.");
    expect(validateUsername(`a${"b".repeat(24)}`)).toBe(
      "Máximo 24 caracteres.",
    );
  });

  it("exige empezar por letra", () => {
    expect(validateUsername("1alex")).toBe("Debe empezar por una letra.");
    expect(validateUsername("_alex")).toBe("Debe empezar por una letra.");
  });

  it("rechaza caracteres no permitidos", () => {
    expect(validateUsername("alex higuera")).toBe(
      "Solo letras, números, guion y guion bajo.",
    );
    expect(validateUsername("alex@casa")).toBe(
      "Solo letras, números, guion y guion bajo.",
    );
    expect(validateUsername("alex.h")).toBe(
      "Solo letras, números, guion y guion bajo.",
    );
  });

  it("rechaza nombres reservados", () => {
    expect(validateUsername("admin")).toBe("Ese nombre está reservado.");
    expect(validateUsername("ATENEA")).toBe("Ese nombre está reservado.");
  });

  it("pide algo cuando está vacío", () => {
    expect(validateUsername("   ")).toBe("Escribe un nombre de usuario.");
  });
});

describe("displayName", () => {
  // El email no se sustituye: solo deja de ser lo que se muestra en primer
  // plano cuando hay nombre elegido.
  it("usa el email mientras no haya nombre elegido", () => {
    expect(displayName(null, "alex@correo.com")).toBe("alex@correo.com");
  });

  it("da prioridad al nombre cuando existe", () => {
    expect(displayName("alex", "alex@correo.com")).toBe("alex");
  });

  it("aguanta que no haya ni nombre ni email", () => {
    expect(displayName(null, null)).toBe("cuenta");
  });
});
