import { getParentData } from "@/lib/data";

const formatDate = (value: Date) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
  }).format(value);

const formatTime = (value: Date | null) =>
  value
    ? new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }).format(value)
    : "TBD";

export default async function ParentPage() {
  const data = await getParentData();
  return (
    <div className="min-h-screen px-6 pb-16 pt-10 text-[color:var(--ink)]">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <header className="rounded-[28px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)] backdrop-blur">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
                Parent portal
              </p>
              <h1 className="font-display text-3xl">
                {data.studentName}&apos;s pickup plan
              </h1>
            </div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            View upcoming pickups, driver details, and live notes from the
            dispatcher.
          </p>
        </header>

        <section className="rounded-[26px] border border-black/10 bg-[color:var(--card)] p-6 shadow-[0_24px_50px_-36px_var(--shadow)]">
          <h2 className="font-display text-2xl">Upcoming pickups</h2>
          <div className="mt-4 divide-y divide-black/10 text-sm">
            {data.schedule.map((item) => (
              <div
                key={`${item.date.toISOString()}-${item.time?.toISOString() ?? "tbd"}`}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-semibold">
                    {formatDate(item.date)} • {formatTime(item.time)}
                  </p>
                  <p className="text-xs text-[color:var(--muted)]">
                    {item.school} • Driver {item.driver}
                  </p>
                </div>
                <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[24px] border border-black/10 bg-white/70 p-5 shadow-[0_20px_40px_-32px_var(--shadow)]">
            <p className="text-xs uppercase tracking-[0.26em] text-[color:var(--muted)]">
              Contact
            </p>
            <p className="mt-2 font-semibold">Driver: Devon R.</p>
            <p className="text-sm text-[color:var(--muted)]">
              Call or text within the app for live updates.
            </p>
          </div>
          <div className="rounded-[24px] border border-black/10 bg-[color:var(--ink)] p-5 text-white shadow-[0_20px_40px_-32px_var(--shadow)]">
            <p className="text-xs uppercase tracking-[0.26em] text-white/60">
              Notes
            </p>
            <p className="mt-2 text-sm text-white/80">
              Front office sign-out required. Please have ID ready.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
