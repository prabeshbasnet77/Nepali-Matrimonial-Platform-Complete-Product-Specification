import React from "react";
import { Loader2, X } from "lucide-react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "gold";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const variants: Record<string, string> = {
      primary: "bg-[#702C3B] text-white hover:bg-[#58202D] shadow-sm",
      secondary: "bg-[#9B3038] text-white hover:bg-[#82242B] shadow-sm",
      gold: "bg-[#C5A15A] text-[#302A28] font-semibold hover:bg-[#b69049] shadow-sm",
      outline: "border border-[#702C3B]/35 bg-white text-[#702C3B] hover:bg-[#FAF6ED]",
      ghost: "bg-transparent text-[#302A28] hover:bg-[#EDE3D3]/60",
      danger: "bg-rose-700 text-white hover:bg-rose-800",
    };
    const sizes: Record<string, string> = {
      sm: "px-3 py-1.5 text-xs rounded-lg",
      md: "px-4 py-2.5 text-sm rounded-xl",
      lg: "px-6 py-3 text-base rounded-xl",
    };
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "btn-sheen inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#EDE3D3] bg-white editorial-shadow",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Input({
  className,
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#302A28]/80">
          {label}
        </label>
      )}
      <input
        className={cn(
          "w-full rounded-xl border border-[#EDE3D3] bg-white px-3.5 py-2.5 text-sm text-[#302A28] placeholder:text-[#302A28]/40 focus:border-[#702C3B] focus:outline-none focus:ring-2 focus:ring-[#702C3B]/15",
          error && "border-[#9B3038]",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#9B3038]">{error}</p>}
    </div>
  );
}

export function Select({
  className,
  label,
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#302A28]/80">
          {label}
        </label>
      )}
      <select
        className={cn(
          "w-full rounded-xl border border-[#EDE3D3] bg-white px-3.5 py-2.5 text-sm text-[#302A28] focus:border-[#702C3B] focus:outline-none focus:ring-2 focus:ring-[#702C3B]/15",
          error && "border-[#9B3038]",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-[#9B3038]">{error}</p>}
    </div>
  );
}

export function Textarea({
  className,
  label,
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#302A28]/80">
          {label}
        </label>
      )}
      <textarea
        className={cn(
          "w-full rounded-xl border border-[#EDE3D3] bg-white px-3.5 py-2.5 text-sm text-[#302A28] placeholder:text-[#302A28]/40 focus:border-[#702C3B] focus:outline-none focus:ring-2 focus:ring-[#702C3B]/15",
          error && "border-[#9B3038]",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#9B3038]">{error}</p>}
    </div>
  );
}

export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: "default" | "gold" | "maroon" | "verified" | "warning" | "danger";
  className?: string;
  children: React.ReactNode;
}) {
  const styles: Record<string, string> = {
    default: "bg-[#EDE3D3] text-[#302A28]",
    gold: "bg-[#C5A15A]/20 text-[#702C3B] border border-[#C5A15A]/45",
    maroon: "bg-[#702C3B] text-white",
    verified: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    danger: "bg-rose-50 text-[#9B3038] border border-rose-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-[#EDE3D3]/70", className)} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C5A15A]/45 bg-[#FAF6ED]/70 px-6 py-12 text-center">
      {icon && <div className="mb-3 rounded-full bg-[#EDE3D3] p-3 text-[#702C3B]">{icon}</div>}
      <h3 className="font-serif text-lg font-semibold text-[#302A28]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#302A28]/70">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302A28]/55 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EDE3D3] bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#EDE3D3] pb-3">
          <h3 className="font-serif text-xl font-semibold text-[#702C3B]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#302A28]/60 hover:bg-[#FAF6ED] hover:text-[#302A28] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
