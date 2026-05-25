import { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-card border border-border rounded-lg p-6 min-w-0 ${className}`}>{children}</div>
  );
}

export function SurfaceCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-surface border border-border rounded-md p-4 min-w-0 ${className}`}>{children}</div>
  );
}

export function Label({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <div className={`text-[10px] tracking-[2px] mb-2 ${accent ? "text-teal" : "text-text-muted"}`}>
      {children}
    </div>
  );
}

type BadgeTone = "teal" | "amber" | "red" | "blue" | "ghost";
export function Badge({ children, tone = "ghost", className = "" }: { children: ReactNode; tone?: BadgeTone; className?: string }) {
  const tones: Record<BadgeTone, string> = {
    teal: "bg-teal-bg text-teal border-teal-dim",
    amber: "bg-amber-bg text-amber border-[#3D2A08]",
    red: "bg-red-bg text-red border-[#3A1010]",
    blue: "bg-blue-bg text-blue border-[#102840]",
    ghost: "bg-transparent text-text-muted border-border-hi",
  };
  return (
    <span
      className={`inline-block whitespace-nowrap text-[10px] tracking-[1.5px] px-2.5 py-0.5 rounded border font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatCard({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "teal" | "red" | "amber" }) {
  const colors = {
    default: "text-text",
    teal: "text-teal",
    red: "text-red",
    amber: "text-amber",
  };
  return (
    <div className="bg-surface border border-border rounded-md p-4 min-w-0">
      <div className="text-[10px] tracking-[1.5px] text-text-muted mb-1">{label}</div>
      <div className={`font-display font-bold text-2xl sm:text-3xl leading-none break-words ${colors[tone]}`}>{value}</div>
    </div>
  );
}

export function DataRow({ label, value, valueClass = "" }: { label: string; value: ReactNode; valueClass?: string }) {
  return (
    <div className="flex justify-between items-start gap-3 py-1 border-b border-border last:border-b-0 text-xs min-w-0">
      <span className="text-text-muted shrink-0">{label}</span>
      <span className={`text-text font-medium text-right break-words min-w-0 ${valueClass}`}>{value}</span>
    </div>
  );
}

export function SectionHeader({ tag, title }: { tag: string; title: string }) {
  return (
    <div className="flex items-center gap-4 mb-7 pb-3 border-b border-border">
      <span className="text-[10px] tracking-[2px] text-teal bg-teal-bg border border-teal-dim px-2.5 py-0.5 rounded">
        {tag}
      </span>
      <span className="font-display font-semibold text-xl text-white tracking-wider">{title}</span>
    </div>
  );
}
