import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddBookmarkForm } from "./add-bookmark-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/lib/bookmarks/actions", () => ({
  createBookmark: vi.fn(async () => ({ ok: true })),
}));

const META = {
  url: "https://ejemplo.com",
  title: "Título extraído",
  description: "Descripción extraída",
  faviconUrl: null,
  screenshotUrl: null,
};

function mockFetchMeta() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      json: async () => ({ ok: true, meta: META }),
    })),
  );
}

describe("AddBookmarkForm", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("expone título y descripción como campos editables", () => {
    render(<AddBookmarkForm categories={[]} />);
    expect(screen.getByLabelText("Título")).toBeInTheDocument();
    expect(screen.getByLabelText("Descripción")).toBeInTheDocument();
  });

  it("rellena título y descripción al extraer los metadatos", async () => {
    const user = userEvent.setup();
    mockFetchMeta();
    render(<AddBookmarkForm categories={[]} />);

    await user.type(screen.getByLabelText("URL del sitio"), "ejemplo.com");
    await user.click(screen.getByRole("button", { name: /extraer datos/i }));

    await waitFor(() => {
      expect(screen.getByLabelText("Título")).toHaveValue("Título extraído");
    });
    expect(screen.getByLabelText("Descripción")).toHaveValue(
      "Descripción extraída",
    );
  });

  it("no pisa lo que el usuario ya había escrito", async () => {
    const user = userEvent.setup();
    mockFetchMeta();
    render(<AddBookmarkForm categories={[]} />);

    await user.type(screen.getByLabelText("Título"), "Mi título");
    await user.type(screen.getByLabelText("URL del sitio"), "ejemplo.com");
    await user.click(screen.getByRole("button", { name: /extraer datos/i }));

    await waitFor(() => {
      expect(screen.getByLabelText("Descripción")).toHaveValue(
        "Descripción extraída",
      );
    });
    expect(screen.getByLabelText("Título")).toHaveValue("Mi título");
  });

  it("avisa si se pide extraer sin URL", async () => {
    const user = userEvent.setup();
    render(<AddBookmarkForm categories={[]} />);

    await user.click(screen.getByRole("button", { name: /extraer datos/i }));
    expect(await screen.findByText("Introduce una URL.")).toBeInTheDocument();
  });
});
