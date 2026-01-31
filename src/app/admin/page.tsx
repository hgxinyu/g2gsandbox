import { getAdminData } from "@/lib/data";

const formatDate = (value: Date) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(value);

export default async function AdminPage() {
  const data = await getAdminData();

  return (
    <div className="min-h-screen px-6 pb-16 pt-10 text-[color:var(--ink)]">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <header className="rounded-[28px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)] backdrop-blur">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
                Admin hub
              </p>
              <h1 className="font-display text-3xl">Program overview</h1>
            </div>
          </div>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Manage sites, drivers, and student rosters. Set policies and confirm
            compliance documents.
          </p>
          <p className="mt-4 text-xs uppercase tracking-[0.24em] text-[color:var(--muted)]">
            {data.dbStatus}
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[26px] border border-black/10 bg-[color:var(--card)] p-6 shadow-[0_24px_50px_-36px_var(--shadow)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl">Sites</h2>
              <a
                className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold"
                href="/admin/sites"
              >
                Add site
              </a>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              {data.sites.map((site) => (
                <div
                  key={site.name}
                  className="rounded-2xl border border-black/10 bg-white px-4 py-3 shadow-[0_16px_30px_-26px_var(--shadow)]"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{site.name}</p>
                    <span className="rounded-full border border-black/10 bg-[color:var(--paper)] px-3 py-1 text-xs font-semibold">
                      {site.students} students
                    </span>
                  </div>
                  <p className="text-xs text-[color:var(--muted)]">
                    {site.drivers} drivers assigned
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl">Drivers</h3>
              <a
                className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold"
                href="/admin/drivers"
              >
                Add driver
              </a>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              {data.drivers.map((driver) => (
                <div
                  key={driver.name}
                  className="rounded-2xl border border-black/10 bg-[color:var(--paper)] px-4 py-3"
                >
                  <p className="font-semibold">{driver.name}</p>
                  <p className="text-xs text-[color:var(--muted)]">
                    {driver.status} ? {driver.vehicle}
                  </p>
                  <p className="text-xs text-[color:var(--muted)]">
                    Sites: {driver.sites || "Unassigned"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[26px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl">Students</h3>
              <a
                className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold"
                href="/admin/students"
              >
                Add student
              </a>
            </div>
            <div className="mt-4 divide-y divide-black/10 text-sm">
              {data.students.map((student) => (
                <div
                  key={student.name}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-xs text-[color:var(--muted)]">
                      {student.school}
                    </p>
                  </div>
                  <span className="rounded-full border border-black/10 bg-[color:var(--paper)] px-3 py-1 text-xs font-semibold">
                    {student.site}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] border border-black/10 bg-[color:var(--card)] p-6 shadow-[0_24px_50px_-36px_var(--shadow)]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl">Schedules</h3>
              <a
                className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold"
                href="/admin/schedules"
              >
                New schedule
              </a>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              {data.plans.map((plan) => (
                <div
                  key={`${plan.site}-${plan.date.toISOString()}`}
                  className="rounded-2xl border border-black/10 bg-white px-4 py-3 shadow-[0_16px_30px_-26px_var(--shadow)]"
                >
                  <p className="font-semibold">{formatDate(plan.date)}</p>
                  <p className="text-xs text-[color:var(--muted)]">
                    {plan.site} ? {plan.assignments} assignments
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-[26px] border border-black/10 bg-[color:var(--ink)] p-6 text-white shadow-[0_24px_50px_-36px_var(--shadow)]">
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">
            Compliance
          </p>
          <div className="mt-4 grid gap-4 text-sm md:grid-cols-3">
            {[
              "Driver background checks",
              "Parent pickup authorizations",
              "School partnership agreements",
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/15 px-4 py-3"
              >
                {item}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
