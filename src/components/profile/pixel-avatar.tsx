import { avatarCells, GRID } from "@/lib/profile/avatar";

type Props = {
  /** Semilla del perfil. Si es null se pinta el hueco vacío. */
  seed: string | null;
  /** Lado en píxeles. */
  size?: number;
  className?: string;
};

/**
 * Avatar de píxeles generado a partir de la semilla.
 *
 * Se dibuja en SVG en vez de canvas: es nítido a cualquier tamaño, se renderiza
 * en el servidor (sin parpadeo al hidratar) y no necesita JavaScript en cliente.
 * Al ser determinista, el mismo perfil da siempre el mismo dibujo sin guardar
 * ninguna imagen.
 */
export function PixelAvatar({ seed, size = 64, className }: Props) {
  const cells = seed ? avatarCells(seed) : [];

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${GRID} ${GRID}`}
      // Sin interpolación: los bordes de los píxeles quedan duros, como toca.
      shapeRendering="crispEdges"
      className={className}
      role="img"
      aria-label="Avatar generado"
    >
      <rect width={GRID} height={GRID} fill="var(--panel-2)" />
      {cells.map((color, index) =>
        color ? (
          <rect
            // La posición es la identidad de la celda; la rejilla es fija.
            // biome-ignore lint/suspicious/noArrayIndexKey: el índice ES la posición
            key={index}
            x={index % GRID}
            y={Math.floor(index / GRID)}
            width={1}
            height={1}
            fill={color}
          />
        ) : null,
      )}
    </svg>
  );
}
