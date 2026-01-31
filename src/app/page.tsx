import { getDashboardData } from "@/lib/data";

const routes = [
  { label: "Dispatcher", href: "/dispatch" },
  { label: "Driver View", href: "/driver" },
  { label: "Parent Portal", href: "/parent" },
  { label: "Admin Hub", href: "/admin" },
];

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

export default async function Home() {
  const data = await getDashboardData();
  return (
    <div className="min-h-screen pb-16 text-[15px] text-[color:var(--ink)]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-8 reveal">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--muted)]">
            AfterSchool Loop
          </p>
          <h1 className="font-display text-2xl text-[color:var(--ink)]">
            Pickup Operations Console
          </h1>
        </div>
        <nav className="hidden items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-sm shadow-[0_18px_40px_-28px_var(--shadow)] backdrop-blur md:flex">
          {routes.map((route) => (
            <a
              key={route.href}
              href={route.href}
              className="rounded-full px-3 py-1 text-[color:var(--muted)] transition hover:text-[color:var(--ink)]"
            >
              {route.label}
            </a>
          ))}
        </nav>
        <a
          className="rounded-full bg-[color:var(--accent)] px-5 py-2 text-sm font-semibold text-white shadow-[0_18px_40px_-20px_var(--shadow)] transition hover:translate-y-[-1px]"
          href="/dispatch"
        >
          Create schedule
        </a>
      </header>

      <main className="mx-auto mt-12 grid w-full max-w-6xl gap-10 px-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[28px] border border-black/10 bg-[color:var(--card)] p-8 shadow-[0_30px_60px_-40px_var(--shadow)] reveal reveal-delay-1">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
                Multi-site scheduling
              </p>
              <h2 className="font-display text-4xl leading-tight text-[color:var(--ink)]">
                Keep every pickup aligned across schools, drivers, and sites.
              </h2>
            </div>
            <div className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
              Flexible daily edits
            </div>
          </div>
          <p className="mt-6 text-base leading-7 text-[color:var(--muted)]">
            Build schedules per day, assign drivers by school, and keep parents
            informed. Changes stay instant so you can swap drivers, move pickup
            times, or add notes without the chaos.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Sites covered",
                value: String(data.stats.sites),
                detail: "Milpitas, Fremont",
              },
              {
                title: "Drivers on duty",
                value: String(data.stats.drivers),
                detail: "Live route lists updated hourly",
              },
              {
                title: "Students today",
                value: String(data.stats.students),
                detail: "Including 6 split-campus pickups",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_20px_40px_-30px_var(--shadow)]"
              >
                <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted)]">
                  {card.title}
                </p>
                <p className="font-display text-3xl text-[color:var(--ink)]">
                  {card.value}
                </p>
                <p className="text-sm text-[color:var(--muted)]">
                  {card.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-[26px] border border-black/10 bg-white/80 p-6 shadow-[0_26px_50px_-38px_var(--shadow)] backdrop-blur reveal reveal-delay-1">
            <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
              Today at a glance
            </p>
            <h3 className="font-display text-2xl text-[color:var(--ink)]">
              Pickup queue for {formatDate(data.planDate)}
            </h3>
            <div className="mt-5 space-y-4">
              {data.assignments.map((item) => (
                <div
                  key={item.student}
                  className="rounded-2xl border border-black/10 bg-[color:var(--paper)] px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[color:var(--ink)]">
                        {item.student}
                      </p>
                      <p className="text-sm text-[color:var(--muted)]">
                        {item.school} • {item.driver}
                      </p>
                    </div>
                    <span className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-[color:var(--ink)]">
                      {formatTime(item.time)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">
                    Note
                  </p>
                  <p className="text-sm text-[color:var(--ink)]">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] border border-black/10 bg-[color:var(--ink)] p-6 text-white shadow-[0_30px_50px_-36px_var(--shadow)] reveal reveal-delay-2">
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Role-specific
            </p>
            <h3 className="font-display text-2xl">
              The right view for every team member.
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li>Dispatcher: create, swap, and rebalance in minutes.</li>
              <li>Drivers: clean lists by school with pickup times.</li>
              <li>Parents: transparent schedules and live notes.</li>
            </ul>
          </div>
        </section>
      </main>

      <section className="mx-auto mt-14 w-full max-w-6xl px-6 reveal reveal-delay-2">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Set the day",
              detail:
                "Pick a date, pull enrolled students, and auto-group by school.",
            },
            {
              title: "Assign drivers",
              detail:
                "Drag students onto drivers or split by availability windows.",
            },
            {
              title: "Share instantly",
              detail:
                "Drivers see their list immediately, parents get the update.",
            },
          ].map((step, index) => (
            <div
              key={step.title}
              className="rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-[0_20px_40px_-30px_var(--shadow)]"
            >
              <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--muted)]">
                Step {index + 1}
              </p>
              <p className="font-display text-2xl text-[color:var(--ink)]">
                {step.title}
              </p>
              <p className="mt-3 text-sm text-[color:var(--muted)]">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
