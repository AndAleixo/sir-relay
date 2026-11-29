export const tipStyles = {
  root: "pointer-events-none absolute z-30 flex items-center gap-1.5 whitespace-nowrap rounded-button border border-[var(--border)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-within:opacity-100",
  kbd: "inline-flex min-w-[1.35rem] items-center justify-center rounded-[4px] border border-[var(--border)] bg-[var(--surface-bg)] px-1.5 py-0.5 font-sans text-[10px] font-semibold tracking-wide text-[var(--text-primary)]",
  side: {
    top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
    bottom: "left-1/2 top-full mt-2 -translate-x-1/2",
    left: "right-full top-1/2 mr-2 -translate-y-1/2",
    right: "left-full top-1/2 ml-2 -translate-y-1/2",
  },
} as const;
