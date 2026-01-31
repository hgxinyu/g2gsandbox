import { getPrisma } from "@/lib/db";
import { redirect } from "next/navigation";

async function createStudent(formData: FormData) {
  "use server";
  const prisma = getPrisma();
  if (!prisma) {
    return;
  }

  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const schoolId = String(formData.get("schoolId") ?? "").trim() || null;
  const siteId = String(formData.get("siteId") ?? "").trim() || null;
  const grade = String(formData.get("grade") ?? "").trim() || null;
  const pickupNotes = String(formData.get("pickupNotes") ?? "").trim() || null;
  const medicalNotes = String(formData.get("medicalNotes") ?? "").trim() || null;

  if (!firstName || !lastName) {
    return;
  }

  await prisma.student.create({
    data: {
      firstName,
      lastName,
      schoolId,
      siteId,
      grade,
      pickupNotes,
      medicalNotes,
    },
  });

  redirect("/admin");
}

export default async function AdminStudentsPage() {
  const prisma = getPrisma();
  const schools = prisma
    ? await prisma.school.findMany({ select: { id: true, name: true } })
    : [];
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
          <h1 className="font-display text-3xl">Add Student</h1>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            Add a student and connect them to a school and site.
          </p>
        </header>

        <form
          action={createStudent}
          className="rounded-[26px] border border-black/10 bg-white/80 p-6 shadow-[0_24px_50px_-36px_var(--shadow)]"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm">
              First name
              <input
                name="firstName"
                required
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              Last name
              <input
                name="lastName"
                required
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              School
              <select
                name="schoolId"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              >
                <option value="">Unassigned</option>
                {schools.map((school) => (
                  <option key={school.id} value={school.id}>
                    {school.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Site
              <select
                name="siteId"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              >
                <option value="">Unassigned</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Grade
              <input
                name="grade"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm">
              Pickup notes
              <input
                name="pickupNotes"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Medical notes
              <textarea
                name="medicalNotes"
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
              Save student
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
