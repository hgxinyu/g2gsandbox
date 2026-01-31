import { getDispatchData } from "@/lib/data";

const formatDate = (value: Date) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(value);

const formatTime = (value: Date | null) =>
  value
    ? new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }).format(value)
    : "TBD";

export default async function DispatchPage() {
  const data = await getDispatchData();
  return (
    <div className="min-h-screen px-6 pb-16 pt-10 text-[color:var(--ink)]">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <header className="rounded-[28px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)] backdrop-blur">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
                Dispatch
              </p>
              <h1 className="font-display text-3xl">
                Build the pickup plan for {formatDate(data.planDate)}
              </h1>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-[color:var(--muted)]">
            Adjust assignments, update pickup times, and push changes live to
            drivers and parents. Use this as the control center for any same-day
            changes.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            {data.sites.map((site) => (
              <span
                key={site}
                className="rounded-full border border-black/10 bg-[color:var(--paper)] px-3 py-1 font-semibold"
              >
                {site}
              </span>
            ))}
            <span className="rounded-full border border-black/10 bg-[color:var(--accent)] px-3 py-1 font-semibold text-white">
              Live updates on
            </span>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[26px] border border-black/10 bg-[color:var(--card)] p-6 shadow-[0_24px_50px_-36px_var(--shadow)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl">Assignments</h2>
              <button className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold">
                Add pickup
              </button>
            </div>
            <div className="mt-4 divide-y divide-black/10 text-sm">
              {data.assignments.map((assignment) => (
                <div
                  key={`${assignment.student}-${assignment.time}`}
                  className="grid gap-2 py-4 md:grid-cols-[80px_1fr_140px]"
                >
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]">
                    {formatTime(assignment.time)}
                  </div>
                  <div>
                    <p className="font-semibold">{assignment.student}</p>
                    <p className="text-xs text-[color:var(--muted)]">
                      {assignment.school} • {assignment.note}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold">
                      {assignment.driver}
                    </span>
                    <button className="text-xs uppercase tracking-[0.2em] text-[color:var(--accent-2)]">
                      Reassign
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[26px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)]">
              <h3 className="font-display text-xl">Driver coverage</h3>
            <div className="mt-4 space-y-4 text-sm">
                {data.driverCoverage.map((row) => (
                  <div
                    key={row.driver}
                    className="rounded-2xl border border-black/10 bg-[color:var(--paper)] px-4 py-3"
                  >
                    <p className="font-semibold">{row.driver}</p>
                    <p className="text-xs text-[color:var(--muted)]">
                      {row.count} pickups • {row.schools}
                    </p>
                  </div>
                ))}
            </div>
          </div>

            <div className="rounded-[26px] border border-black/10 bg-[color:var(--ink)] p-6 text-white shadow-[0_24px_50px_-36px_var(--shadow)]">
              <p className="text-xs uppercase tracking-[0.3em] text-white/60">
                Quick actions
              </p>
              <div className="mt-4 space-y-3 text-sm text-white/80">
                <button className="w-full rounded-full border border-white/20 px-4 py-2 text-left">
                  Import roster for February 1
                </button>
                <button className="w-full rounded-full border border-white/20 px-4 py-2 text-left">
                  Send driver SMS summary
                </button>
                <button className="w-full rounded-full border border-white/20 px-4 py-2 text-left">
                  Notify parents of delay
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
