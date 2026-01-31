import { getPrisma } from "@/lib/db";
import { redirect } from "next/navigation";

async function createSchedule(formData: FormData) {
  "use server";
  const prisma = getPrisma();
  if (!prisma) {
    return;
  }

  const siteId = String(formData.get("siteId") ?? "").trim();
  const serviceDate = String(formData.get("serviceDate") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!siteId || !serviceDate) {
    return;
  }

  await prisma.pickupPlan.create({
    data: {
      siteId,
      serviceDate: new Date(serviceDate),
      notes,
    },
  });

  redirect("/admin");
}

export default async function AdminSchedulesPage() {
  const prisma = getPrisma();
  const sites = prisma
    ? await prisma.site.findMany({ select: { id: true, name: true } })
    : [];

  return (
    <div className="min-h-screen px-6 pb-16 pt-10 text-[color:var(--ink)]">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="rounded-[28px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
            Admin
          </p>
          <h1 className="font-display text-3xl">Add Schedule</h1>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Create a pickup plan for a site on a specific date.
          </p>
        </header>

        <form
          action={createSchedule}
          className="rounded-[26px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)]"
        >
          <div className="grid gap-4">
            <label className="text-sm">
              Site
              <select
                name="siteId"
                required
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              >
                <option value="">Select a site</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Service date
              <input
                type="date"
                name="serviceDate"
                required
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              Notes
              <textarea
                name="notes"
                rows={3}
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-full bg-[color:var(--accent)] px-5 py-2 text-sm font-semibold text-white"
            >
              Save schedule
            </button>
            <a
              className="rounded-full border border-black/10 bg-white px-5 py-2 text-sm font-semibold"
              href="/admin"
            >
              Cancel
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
