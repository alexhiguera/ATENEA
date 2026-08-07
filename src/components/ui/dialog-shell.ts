/**
 * Clases del contenedor `<dialog>` de los modales de ATENEA.
 *
 * En móvil se comporta como *bottom sheet*: pegado al borde inferior, a ancho
 * completo y con las esquinas superiores redondeadas, para que quede al alcance
 * del pulgar. En escritorio vuelve a ser un modal centrado.
 *
 * El ancho de escritorio lo pone cada modal con una clase literal (`md:w-[…]`):
 * Tailwind analiza el código de forma estática y no vería una clase construida
 * dinámicamente.
 *
 * `dvh` en vez de `vh` para que la barra de direcciones del navegador móvil no
 * deje el modal cortado al aparecer o desaparecer.
 */
export const DIALOG_SHELL =
  "m-0 mb-0 mt-auto max-h-[92dvh] w-full max-w-full overflow-y-auto rounded-b-none rounded-t-[18px] border border-line bg-panel p-0 text-txt backdrop:bg-[rgba(5,8,13,.72)] backdrop:backdrop-blur-sm md:m-auto md:max-h-[calc(100dvh-4rem)] md:rounded-[14px]";
