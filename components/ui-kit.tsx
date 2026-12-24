"use client"

import { cn } from "@/lib/utils"
import type { ReactNode, InputHTMLAttributes, SelectHTMLAttributes } from "react"

export function GlassCard({
  children,
  className,
  glow = false,
}: {
  children: ReactNode
  className?: string
  glow?: boolean
}) {
  return (
    <div
      className={cn(
        "group relative rounded-3xl",
        // Gradient hairline border wrapper — warna mengikuti tema
        "bg-gradient-to-br from-[color-mix(in_oklch,var(--foreground)_18%,transparent)] via-[color-mix(in_oklch,var(--gold)_10%,transparent)] to-[color-mix(in_oklch,var(--blue)_14%,transparent)] p-px shadow-xl backdrop-blur-xl",
        glow && "shadow-[0_20px_50px_-20px] shadow-[color-mix(in_oklch,var(--purple)_45%,transparent)]",
        className,
      )}
    >
      <div className="surface-strong ring-soft rounded-[calc(1.5rem-1px)] p-5">{children}</div>
    </div>
  )
}

const inputBase =
  "peer w-full rounded-2xl border border-[var(--line)] bg-[color-mix(in_oklch,var(--muted)_45%,transparent)] px-4 py-3 text-base text-foreground " +
  "placeholder:text-muted-foreground outline-none transition-all duration-200 " +
  "hover:border-[color-mix(in_oklch,var(--gold)_40%,var(--line))] " +
  "focus:border-[var(--gold)] focus:bg-[color-mix(in_oklch,var(--card)_70%,transparent)] focus:ring-2 focus:ring-[var(--gold)]/40"

export function TextField({
  label,
  hint,
  icon,
  className,
  ...props
}: { label: string; hint?: string; icon?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-foreground/90">{label}</span>
      <span className="relative block">
        {icon ? (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors peer-focus:text-[var(--gold)] [&>svg]:h-4 [&>svg]:w-4">
            {icon}
          </span>
        ) : null}
        <input className={cn(inputBase, icon && "pl-10", className)} {...props} />
      </span>
      {hint ? <span className="mt-1 block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  )
}

export function SelectField({
  label,
  children,
  className,
  ...props
}: { label: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-foreground/90">{label}</span>
      <span className="relative block">
        <select
          className={cn(inputBase, "appearance-none bg-[var(--background)]/40 pr-10", className)}
          {...props}
        >
          {children}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </label>
  )
}

export function GradientButton({
  children,
  className,
  ...props
}: { children: ReactNode } & InputHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "sheen-host inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-semibold",
        "bg-[linear-gradient(100deg,var(--gold),var(--purple)_55%,var(--blue))] bg-[length:200%_100%] bg-left text-white",
        "shadow-lg shadow-[color-mix(in_oklch,var(--purple)_35%,transparent)] transition-all duration-300 hover:bg-right hover:-translate-y-px hover:shadow-xl active:scale-[0.98] disabled:opacity-60",
        className,
      )}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  className,
  ...props
}: { children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-[var(--line)] surface px-5 py-3 text-base font-semibold text-foreground",
        "transition-all duration-200 hover:-translate-y-px hover:border-[color-mix(in_oklch,var(--gold)_45%,var(--line))] active:scale-[0.98] disabled:opacity-60",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
