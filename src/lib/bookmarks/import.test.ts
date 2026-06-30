import { describe, expect, it } from "vitest";
import { parseNetscapeBookmarks } from "./import";

const SAMPLE = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
    <DT><H3>Dev</H3>
    <DL><p>
        <DT><A HREF="https://nextjs.org/?utm_source=x" ADD_DATE="1700000000">Next.js &amp; React</A>
        <DT><A HREF="hackthebox.com">Hack The Box</A>
    </DL><p>
    <DT><A HREF="https://nextjs.org">Next duplicado</A>
    <DT><A HREF="javascript:void(0)">malo</A>
    <DT><A HREF="not a url">tampoco</A>
</DL><p>`;

describe("parseNetscapeBookmarks", () => {
  it("extrae, normaliza y decodifica entidades del título", () => {
    const result = parseNetscapeBookmarks(SAMPLE);
    expect(result[0]).toEqual({
      url: "https://nextjs.org/",
      title: "Next.js & React",
    });
  });

  it("normaliza URLs sin esquema y limpia tracking", () => {
    const result = parseNetscapeBookmarks(SAMPLE);
    const urls = result.map((b) => b.url);
    expect(urls).toContain("https://hackthebox.com/");
    // utm_source eliminado en la primera entrada (raíz conserva la barra)
    expect(urls).toContain("https://nextjs.org/");
  });

  it("deduplica por URL normalizada", () => {
    const result = parseNetscapeBookmarks(SAMPLE);
    const next = result.filter((b) => b.url === "https://nextjs.org/");
    expect(next).toHaveLength(1);
  });

  it("descarta enlaces no http(s) o inválidos", () => {
    const urls = parseNetscapeBookmarks(SAMPLE).map((b) => b.url);
    expect(urls.some((u) => u.startsWith("javascript"))).toBe(false);
    expect(urls).not.toContain("not a url");
  });

  it("devuelve lista vacía si no hay anclas", () => {
    expect(parseNetscapeBookmarks("<html><body>nada</body></html>")).toEqual(
      [],
    );
  });

  it("título vacío → null", () => {
    const result = parseNetscapeBookmarks('<DT><A HREF="https://x.com"></A>');
    expect(result[0]).toEqual({ url: "https://x.com/", title: null });
  });
});
