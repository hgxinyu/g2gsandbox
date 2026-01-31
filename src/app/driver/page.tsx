import { getDriverData } from "@/lib/data";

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

export default async function DriverPage() {
  const data = await getDriverData();
  return (
    <div className="min-h-screen px-6 pb-16 pt-10 text-[color:var(--ink)]">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <header className="rounded-[28px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)] backdrop-blur">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
                Driver view
              </p>
              <h1 className="font-display text-3xl">
                {data.driverName} • {data.routeLabel} •{" "}
                {formatDate(data.planDate)}
              </h1>
            </div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Tap a student to see notes, contact info, and check-in status.
          </p>
        </header>

        <section className="rounded-[26px] border border-black/10 bg-[color:var(--card)] p-6 shadow-[0_24px_50px_-36px_var(--shadow)]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Today&apos;s pickups</h2>
            <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold">
              {data.routeStops.length} stops remaining
            </span>
          </div>
          <div className="mt-4 space-y-4 text-sm">
            {data.routeStops.map((stop) => (
              <div
                key={stop.student}
                className="rounded-2xl border border-black/10 bg-white px-4 py-3 shadow-[0_16px_30px_-26px_var(--shadow)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{stop.student}</p>
                    <p className="text-xs text-[color:var(--muted)]">
                      {stop.school}
                    </p>
                  </div>
                  <span className="rounded-full border border-black/10 bg-[color:var(--paper)] px-3 py-1 text-xs font-semibold">
                    {formatTime(stop.time)}
                  </span>
                </div>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
                  Note
                </p>
                <p className="text-sm">{stop.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[24px] border border-black/10 bg-white/70 p-5 shadow-[0_20px_40px_-32px_var(--shadow)]">
            <p className="text-xs uppercase tracking-[0.26em] text-[color:var(--muted)]">
              Next steps
            </p>
            <p className="mt-2 font-semibold">Arrive at Northview at 3:00 PM</p>
            <p className="text-sm text-[color:var(--muted)]">
              Parking in Zone B. Check in at front desk.
            </p>
          </div>
          <div className="rounded-[24px] border border-black/10 bg-[color:var(--ink)] p-5 text-white shadow-[0_20px_40px_-32px_var(--shadow)]">
            <p className="text-xs uppercase tracking-[0.26em] text-white/60">
              Quick actions
            </p>
            <div className="mt-3 space-y-2 text-sm">
              <button className="w-full rounded-full border border-white/20 px-4 py-2 text-left">
                Mark arrival
              </button>
              <button className="w-full rounded-full border border-white/20 px-4 py-2 text-left">
                Send parent ETA
              </button>
              <button className="w-full rounded-full border border-white/20 px-4 py-2 text-left">
                Report delay
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
