import { getPrisma } from "@/lib/db";
import { redirect } from "next/navigation";

async function createSite(formData: FormData) {
  "use server";
  const prisma = getPrisma();
  if (!prisma) {
    return;
  }

  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim() || null;
  const addressLine1 = String(formData.get("addressLine1") ?? "").trim() || null;
  const addressLine2 = String(formData.get("addressLine2") ?? "").trim() || null;
  const state = String(formData.get("state") ?? "").trim() || null;
  const postalCode = String(formData.get("postalCode") ?? "").trim() || null;
  const phone = String(formData.get("phone") ?? "").trim() || null;

  if (!name) {
    return;
  }

  await prisma.site.create({
    data: {
      name,
      city,
      addressLine1,
      addressLine2,
      state,
      postalCode,
      phone,
    },
  });

  redirect("/admin");
}

export default function AdminSitesPage() {
  return (
    <div className="min-h-screen px-6 pb-16 pt-10 text-[color:var(--ink)]">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="rounded-[28px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
            Admin
          </p>
          <h1 className="font-display text-3xl">Add Site</h1>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Create a new after-school site and basic contact details.
          </p>
        </header>

        <form
          action={createSite}
          className="rounded-[26px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)]"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm">
              Site name
              <input
                name="name"
                required
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              City
              <input
                name="city"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Address line 1
              <input
                name="addressLine1"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Address line 2
              <input
                name="addressLine2"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              State
              <input
                name="state"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              Postal code
              <input
                name="postalCode"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              Phone
              <input
                name="phone"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-full bg-[color:var(--accent)] px-5 py-2 text-sm font-semibold text-white"
            >
              Save site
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
