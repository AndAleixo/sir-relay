import { cn } from "@/lib/cn";
import { tipStyles } from "./tip.styles";

export type TipSide = keyof typeof tipStyles.side;

/** Sir hover/focus tip. Parent needs `group relative`. */
export function Tip({
  label,
  shortcut,
  side = "bottom",
  className,
}: {
  label: string;
  /** Optional keyboard chip (e.g. Enter, ⌘K). */
  shortcut?: string;
  side?: TipSide;
  className?: string;
}) {
  return (
    <span role="tooltip" className={cn(tipStyles.root, tipStyles.side[side], className)}>
      <span>{label}</span>
      {shortcut ? <kbd className={tipStyles.kbd}>{shortcut}</kbd> : null}
    </span>
  );
}
