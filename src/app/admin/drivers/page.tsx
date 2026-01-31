import { getPrisma } from "@/lib/db";
import { redirect } from "next/navigation";

async function createDriver(formData: FormData) {
  "use server";
  const prisma = getPrisma();
  if (!prisma) {
    return;
  }

  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim() || null;
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const licenseNumber = String(formData.get("licenseNumber") ?? "").trim() || null;
  const licenseState = String(formData.get("licenseState") ?? "").trim() || null;
  const vehicleLabel = String(formData.get("vehicleLabel") ?? "").trim();

  if (!firstName && !lastName && !displayName) {
    return;
  }

  const user = await prisma.user.create({
    data: {
      role: "driver",
      firstName: firstName || null,
      lastName: lastName || null,
      displayName: displayName || null,
      email,
      phone,
      preferredLanguage: "en",
    },
  });

  const vehicle = vehicleLabel
    ? await prisma.vehicle.create({
        data: { label: vehicleLabel },
      })
    : null;

  await prisma.driver.create({
    data: {
      userId: user.id,
      licenseNumber,
      licenseState,
      vehicleId: vehicle?.id ?? null,
    },
  });

  redirect("/admin");
}

export default function AdminDriversPage() {
  return (
    <div className="min-h-screen px-6 pb-16 pt-10 text-[color:var(--ink)]">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="rounded-[28px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)] backdrop-blur">
          <p className="text-xs uppercase tracking-[0.3em] text-[color:var(--muted)]">
            Admin
          </p>
          <h1 className="font-display text-3xl">Add Driver</h1>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Create a driver profile and optional vehicle assignment.
          </p>
        </header>

        <form
          action={createDriver}
          className="rounded-[26px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)]"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm">
              First name
              <input
                name="firstName"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              Last name
              <input
                name="lastName"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Display name
              <input
                name="displayName"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
                placeholder="Optional"
              />
            </label>
            <label className="text-sm">
              Email
              <input
                type="email"
                name="email"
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
            <label className="text-sm">
              License number
              <input
                name="licenseNumber"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              License state
              <input
                name="licenseState"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Vehicle label
              <input
                name="vehicleLabel"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
                placeholder="e.g. Van 1"
              />
            </label>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-full bg-[color:var(--accent)] px-5 py-2 text-sm font-semibold text-white"
            >
              Save driver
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
