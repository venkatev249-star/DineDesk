interface StatusBadgeProps {
  status: string;
}

const STATUS_MAP: Record<string, { label: string; classes: string }> = {
  placed: {
    label: "Order Placed",
    classes: "bg-[#EAE4D8] text-[#242722] border-[#242722]/15",
  },
  confirmed: {
    label: "Confirmed",
    classes: "bg-[#173D32]/10 text-[#173D32] border-[#173D32]/25",
  },
  preparing: {
    label: "In Preparation",
    classes: "bg-[#B89B62]/15 text-[#7A6130] border-[#B89B62]/35",
  },
  ready: {
    label: "Ready to Serve",
    classes: "bg-[#173D32] text-[#F8F6F0] border-[#173D32]",
  },
  seated: {
    label: "Seated",
    classes: "bg-[#173D32] text-[#F8F6F0] border-[#173D32]",
  },
  completed: {
    label: "Completed",
    classes: "bg-[#242722]/8 text-[#242722]/75 border-[#242722]/15",
  },
  cancelled: {
    label: "Cancelled",
    classes: "bg-[#8B3A3A]/10 text-[#8B3A3A] border-[#8B3A3A]/25",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const cfg = STATUS_MAP[status] || {
    label: status,
    classes: "bg-[#EAE4D8] text-[#242722] border-[#242722]/15",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium tracking-[0.08em] uppercase border rounded-full ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}
