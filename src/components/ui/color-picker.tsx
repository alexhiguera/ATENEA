"use client";

import { CATEGORY_COLORS } from "@/lib/categories/helpers";
import { cn } from "@/lib/utils";

type ColorPickerProps = {
  value: string;
  onChange: (color: string) => void;
  /** Nombre del input oculto, para enviarlo en un <form>. */
  name?: string;
};

/**
 * Selector de color: swatches sugeridos del sistema de diseño + color
 * personalizado. Mantiene el valor en un input oculto para enviarlo en forms.
 */
export function ColorPicker({
  value,
  onChange,
  name = "color",
}: ColorPickerProps) {
  const isCustom = !CATEGORY_COLORS.includes(
    value as (typeof CATEGORY_COLORS)[number],
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {CATEGORY_COLORS.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={`Color ${c}`}
          aria-pressed={value === c}
          onClick={() => onChange(c)}
          className={cn(
            "h-7 w-7 rounded-md border transition-transform",
            value === c
              ? "scale-110 border-txt-bright shadow-[0_0_0_2px_var(--bg),0_0_0_3px_currentColor]"
              : "border-line hover:scale-105",
          )}
          style={{ background: c, color: c }}
        />
      ))}

      {/* Color personalizado */}
      <label
        className={cn(
          "relative grid h-7 w-7 cursor-pointer place-items-center overflow-hidden rounded-md border text-[10px] text-txt-mute",
          isCustom
            ? "scale-110 border-txt-bright"
            : "border-dashed border-line hover:border-neon-dim hover:text-neon",
        )}
        style={isCustom ? { background: value } : undefined}
        title="Color personalizado"
      >
        {!isCustom && (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        )}
        <input
          type="color"
          aria-label="Color personalizado"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>

      <input type="hidden" name={name} value={value} />
    </div>
  );
}
