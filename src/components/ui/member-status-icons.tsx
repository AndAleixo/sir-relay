import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AccountInactiveIcon } from "@/components/ui/account-inactive-icon";

type MemberStatusIconsProps = {
  /** When set, show inactive mark with this accessible label. */
  inactiveLabel?: string | null;
  className?: string;
};

export function MemberStatusIcons({ inactiveLabel, className }: MemberStatusIconsProps) {
  if (!inactiveLabel) return null;

  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5", className)}>
      {inactiveLabel ? <AccountInactiveIcon label={inactiveLabel} /> : null}
    </span>
  );
}

/** Name left · inactive mark right. */
export function MemberNameRow({
  nameNode,
  inactiveLabel,
  className,
}: {
  nameNode: ReactNode;
  inactiveLabel?: string | null;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center justify-between gap-2", className)}>
      <div className="min-w-0 flex-1 truncate">{nameNode}</div>
      {inactiveLabel ? <AccountInactiveIcon label={inactiveLabel} /> : null}
    </div>
  );
}

export function memberInactiveLabel(
  user: {
    active?: boolean;
    accountStatus?: "active" | "invited" | null;
  },
  labels: { invited: string; inactive: string },
): string | null {
  if (user.accountStatus === "invited") return labels.invited;
  if (user.active === false) return labels.inactive;
  return null;
}
