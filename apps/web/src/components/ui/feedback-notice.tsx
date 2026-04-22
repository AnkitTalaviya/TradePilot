import { CheckCircle2, Info, OctagonAlert, X } from "lucide-react";
import { cn } from "@/lib/cn";

type FeedbackTone = "success" | "error" | "info";

interface FeedbackNoticeProps {
  tone: FeedbackTone;
  message: string;
  onDismiss?: () => void;
}

const toneStyles: Record<FeedbackTone, string> = {
  success: "border-success/25 bg-success/10 text-slate-100",
  error: "border-danger/25 bg-danger/10 text-slate-100",
  info: "border-info/25 bg-info/10 text-slate-100"
};

const iconMap = {
  success: CheckCircle2,
  error: OctagonAlert,
  info: Info
} as const;

export function FeedbackNotice({
  tone,
  message,
  onDismiss
}: FeedbackNoticeProps) {
  const Icon = iconMap[tone];

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-2xl border p-4 text-sm",
        toneStyles[tone]
      )}
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-4 w-4" />
        <p className="leading-6">{message}</p>
      </div>
      {onDismiss ? (
        <button
          type="button"
          className="rounded-full border border-white/10 p-1 text-slate-300 transition hover:text-white"
          onClick={onDismiss}
          aria-label="Dismiss feedback"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
