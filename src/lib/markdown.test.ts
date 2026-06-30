import { describe, expect, it } from "vitest";
import { escapeHtml, renderMarkdown } from "./markdown";

describe("escapeHtml", () => {
  it("escapa los caracteres peligrosos", () => {
    expect(escapeHtml(`<script>"x" & 'y'</script>`)).toBe(
      "&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;",
    );
  });
});

describe("renderMarkdown", () => {
  it("devuelve cadena vacía sin contenido", () => {
    expect(renderMarkdown("")).toBe("");
    expect(renderMarkdown("   \n  ")).toBe("");
  });

  it("convierte párrafos y saltos de línea", () => {
    expect(renderMarkdown("hola\nmundo")).toBe("<p>hola<br>mundo</p>");
    expect(renderMarkdown("uno\n\ndos")).toBe("<p>uno</p><p>dos</p>");
  });

  it("encabezados según el número de #", () => {
    expect(renderMarkdown("# Título")).toBe("<h1>Título</h1>");
    expect(renderMarkdown("### Sub")).toBe("<h3>Sub</h3>");
  });

  it("negrita y cursiva", () => {
    expect(renderMarkdown("**fuerte** y *suave*")).toBe(
      "<p><strong>fuerte</strong> y <em>suave</em></p>",
    );
  });

  it("código en línea sin tocar números sueltos", () => {
    expect(renderMarkdown("tengo 5 manzanas y `code` aquí")).toBe(
      "<p>tengo 5 manzanas y <code>code</code> aquí</p>",
    );
  });

  it("bloque de código cercado escapado", () => {
    expect(renderMarkdown("```\n<b>x</b>\n```")).toBe(
      "<pre><code>&lt;b&gt;x&lt;/b&gt;</code></pre>",
    );
  });

  it("listas no ordenadas y ordenadas", () => {
    expect(renderMarkdown("- a\n- b")).toBe("<ul><li>a</li><li>b</li></ul>");
    expect(renderMarkdown("1. a\n2. b")).toBe("<ol><li>a</li><li>b</li></ol>");
  });

  it("citas y líneas horizontales", () => {
    expect(renderMarkdown("> cita")).toBe(
      "<blockquote><p>cita</p></blockquote>",
    );
    expect(renderMarkdown("---")).toBe("<hr>");
  });

  it("enlaces seguros y rechazo de esquemas peligrosos", () => {
    expect(renderMarkdown("[ok](https://x.com)")).toBe(
      '<p><a href="https://x.com" target="_blank" rel="noreferrer noopener">ok</a></p>',
    );
    // javascript: no es un esquema permitido → se deja el texto tal cual.
    expect(renderMarkdown("[no](javascript:alert(1))")).toBe(
      "<p>[no](javascript:alert(1))</p>",
    );
  });

  it("no deja inyectar HTML crudo", () => {
    expect(renderMarkdown("<img src=x onerror=alert(1)>")).toBe(
      "<p>&lt;img src=x onerror=alert(1)&gt;</p>",
    );
  });
});
