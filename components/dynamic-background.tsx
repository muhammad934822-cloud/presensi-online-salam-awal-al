export function DynamicBackground() {
  return (
    <div aria-hidden className="grain pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
      {/* Rainbow aurora — six drifting color blobs sweeping the whole hue wheel */}
      <div className="absolute -top-32 -right-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,oklch(0.78_0.17_30/.16),transparent_65%)] blur-2xl" />
      <div className="absolute top-1/3 -left-32 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,oklch(0.72_0.17_85/.15),transparent_65%)] blur-2xl" />
      <div className="absolute -bottom-40 right-1/4 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,oklch(0.68_0.16_150/.14),transparent_65%)] blur-2xl" />
      <div className="absolute bottom-1/4 left-1/3 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,oklch(0.66_0.18_210/.15),transparent_65%)] blur-2xl" />
      <div className="absolute top-10 left-1/4 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,oklch(0.6_0.2_290/.16),transparent_65%)] blur-2xl" />
      <div className="absolute -top-20 left-1/2 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,oklch(0.68_0.19_340/.14),transparent_65%)] blur-2xl" />

      {/* Slow rainbow sheen across the page */}
      <div className="rainbow-sweep absolute -top-24 left-1/4 h-64 w-[46rem] max-w-full opacity-40" />

      {/* Subtle grid texture */}
      <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(oklch(0.96_0.008_255/1)_1px,transparent_1px),linear-gradient(90deg,oklch(0.96_0.008_255/1)_1px,transparent_1px)] [background-size:44px_44px]" />

      {/* Glowing top edge + depth vignette */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-60" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,oklch(0.1_0.025_265/.55)_100%)]" />
    </div>
  )
}
