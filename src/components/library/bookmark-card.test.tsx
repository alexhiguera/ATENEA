import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { BookmarkWithCategory } from "@/lib/bookmarks/queries";
import { BookmarkCard } from "./bookmark-card";

vi.mock("next/navigation", () => ({
  usePathname: () => "/app",
  useSearchParams: () => new URLSearchParams(),
}));

const bookmark: BookmarkWithCategory = {
  id: "b1",
  url: "https://www.hackthebox.com/",
  title: "Hack The Box",
  description: "Plataforma de ciberseguridad gamificada.",
  favicon_url: null,
  screenshot_url: null,
  notes: null,
  is_favorite: false,
  status: "live",
  category_id: "c1",
  owner_id: "u1",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  category: {
    id: "c1",
    name: "Seguridad",
    slug: "seguridad",
    color: "#ff5d6c",
  },
  tags: [{ id: "t1", name: "ctf" }],
};

describe("BookmarkCard", () => {
  it("muestra título, host, categoría y enlace de apertura", () => {
    render(
      <BookmarkCard
        bookmark={bookmark}
        pending={false}
        onDelete={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(screen.getByText("Hack The Box")).toBeInTheDocument();
    expect(screen.getByText("hackthebox.com")).toBeInTheDocument();
    expect(screen.getByText("Seguridad")).toBeInTheDocument();

    const open = screen.getByRole("link", { name: /abrir/i });
    expect(open).toHaveAttribute("href", "https://www.hackthebox.com/");
    expect(open).toHaveAttribute("target", "_blank");
  });

  it("usa la inicial como favicon de respaldo cuando no hay imagen", () => {
    render(
      <BookmarkCard
        bookmark={bookmark}
        pending={false}
        onDelete={vi.fn()}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getByText("H")).toBeInTheDocument();
  });

  it("invoca onDelete al pulsar eliminar", async () => {
    const onDelete = vi.fn();
    render(
      <BookmarkCard
        bookmark={bookmark}
        pending={false}
        onDelete={onDelete}
        onOpen={vi.fn()}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /eliminar/i }));
    expect(onDelete).toHaveBeenCalledWith("b1");
  });

  it("abre el detalle al pulsar el título", async () => {
    const onOpen = vi.fn();
    render(
      <BookmarkCard
        bookmark={bookmark}
        pending={false}
        onDelete={vi.fn()}
        onOpen={onOpen}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Hack The Box" }));
    expect(onOpen).toHaveBeenCalledWith(bookmark);
  });

  it("ofrece el botón de favorito", () => {
    render(
      <BookmarkCard
        bookmark={bookmark}
        pending={false}
        onDelete={vi.fn()}
        onOpen={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: /marcar .* como favorito/i }),
    ).toBeInTheDocument();
  });
});
