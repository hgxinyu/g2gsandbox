import { getPrisma } from "@/lib/db";

type AssignmentItem = {
  student: string;
  school: string;
  driver: string;
  note: string;
  time: Date | null;
};

type DriverCoverage = {
  driver: string;
  count: number;
  schools: string;
};

type StudentScheduleItem = {
  date: Date;
  time: Date | null;
  school: string;
  driver: string;
  status: string;
};

const fallbackDate = new Date("2026-01-31T00:00:00");

const timeFromString = (value: string) => {
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return null;
  }
  return new Date(1970, 0, 1, hours, minutes, 0);
};

const fallbackAssignments: AssignmentItem[] = [
  {
    student: "Maya Patel",
    school: "Northview Elementary",
    time: timeFromString("15:10"),
    driver: "Devon R.",
    note: "Front office sign-out, sibling pickup",
  },
  {
    student: "Jordan Lee",
    school: "Riverbend Middle",
    time: timeFromString("15:25"),
    driver: "Maria G.",
    note: "Needs booster seat",
  },
  {
    student: "Sofia Torres",
    school: "Roosevelt Academy",
    time: timeFromString("15:40"),
    driver: "Devon R.",
    note: "Call parent on arrival",
  },
];

const fallbackDriverCoverage: DriverCoverage[] = [
  { driver: "Devon R.", count: 6, schools: "Northview, Roosevelt" },
  { driver: "Maria G.", count: 5, schools: "Riverbend, Roosevelt" },
  { driver: "Ari W.", count: 4, schools: "Southridge" },
];

export const getDashboardData = async () => {
  const prisma = getPrisma();
  if (!prisma) {
    return {
      dbStatus: "Database not connected.",
      stats: { sites: 2, drivers: 7, students: 38 },
      planDate: fallbackDate,
      assignments: fallbackAssignments,
    };
  }

  try {
    const [siteCount, driverCount, studentCount, plan] = await Promise.all([
      prisma.site.count(),
      prisma.driver.count(),
      prisma.student.count(),
      prisma.pickupPlan.findFirst({
        orderBy: { serviceDate: "desc" },
        include: {
          assignments: {
            include: {
              student: true,
              school: true,
              driver: { include: { user: true } },
            },
            orderBy: { pickupTime: "asc" },
            take: 6,
          },
        },
      }),
    ]);

    const assignments =
      plan?.assignments.map((assignment) => ({
        student: `${assignment.student.firstName} ${assignment.student.lastName}`,
        school: assignment.school?.name ?? "Unassigned",
        time: assignment.pickupTime,
        driver:
          assignment.driver?.user.displayName ??
          [assignment.driver?.user.firstName, assignment.driver?.user.lastName]
            .filter(Boolean)
            .join(" ") ??
          "Unassigned",
        note: assignment.notes ?? "",
      })) ?? fallbackAssignments;

    return {
      dbStatus: "Connected to Neon.",
      stats: {
        sites: siteCount,
        drivers: driverCount,
        students: studentCount,
      },
      planDate: plan?.serviceDate ?? fallbackDate,
      assignments,
    };
  } catch (error) {
    return {
      dbStatus: "Database connection failed. Using fallback data.",
      stats: { sites: 2, drivers: 7, students: 38 },
      planDate: fallbackDate,
      assignments: fallbackAssignments,
    };
  }
};

export const getDispatchData = async () => {
  const prisma = getPrisma();
  if (!prisma) {
    return {
      dbStatus: "Database not connected.",
      planDate: fallbackDate,
      sites: ["Milpitas", "Fremont"],
      assignments: fallbackAssignments,
      driverCoverage: fallbackDriverCoverage,
    };
  }

  try {
    const [siteRows, plan] = await Promise.all([
      prisma.site.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
      prisma.pickupPlan.findFirst({
        orderBy: { serviceDate: "desc" },
        include: {
          assignments: {
            include: {
              student: true,
              school: true,
              driver: { include: { user: true } },
            },
            orderBy: { pickupTime: "asc" },
          },
        },
      }),
    ]);

    const assignments =
      plan?.assignments.map((assignment) => ({
        student: `${assignment.student.firstName} ${assignment.student.lastName}`,
        school: assignment.school?.name ?? "Unassigned",
        time: assignment.pickupTime,
        driver:
          assignment.driver?.user.displayName ??
          [assignment.driver?.user.firstName, assignment.driver?.user.lastName]
            .filter(Boolean)
            .join(" ") ??
          "Unassigned",
        note: assignment.notes ?? "",
      })) ?? fallbackAssignments;

    const driverMap = new Map<string, { count: number; schools: Set<string> }>();
    assignments.forEach((item) => {
      const entry = driverMap.get(item.driver) ?? {
        count: 0,
        schools: new Set<string>(),
      };
      entry.count += 1;
      if (item.school) {
        entry.schools.add(item.school);
      }
      driverMap.set(item.driver, entry);
    });

    const driverCoverage = Array.from(driverMap.entries()).map(
      ([driver, info]) => ({
        driver,
        count: info.count,
        schools: Array.from(info.schools).join(", "),
      }),
    );

    return {
      dbStatus: "Connected to Neon.",
      planDate: plan?.serviceDate ?? fallbackDate,
      sites: siteRows.map((site) => site.name),
      assignments,
      driverCoverage: driverCoverage.length ? driverCoverage : fallbackDriverCoverage,
    };
  } catch (error) {
    return {
      dbStatus: "Database connection failed. Using fallback data.",
      planDate: fallbackDate,
      sites: ["Milpitas", "Fremont"],
      assignments: fallbackAssignments,
      driverCoverage: fallbackDriverCoverage,
    };
  }
};

export const getDriverData = async () => {
  const prisma = getPrisma();
  if (!prisma) {
    return {
      dbStatus: "Database not connected.",
      driverName: "Devon R.",
      routeLabel: "Route 2",
      planDate: fallbackDate,
      routeStops: fallbackAssignments,
    };
  }

  try {
    const driver = await prisma.driver.findFirst({
      include: { user: true },
      orderBy: { createdAt: "desc" },
    });

    if (!driver) {
      return {
        dbStatus: "Connected to Neon. No drivers yet.",
        driverName: "Driver",
        routeLabel: "Route",
        planDate: fallbackDate,
        routeStops: fallbackAssignments,
      };
    }

    const plan = await prisma.pickupPlan.findFirst({
      where: { assignments: { some: { driverId: driver.id } } },
      orderBy: { serviceDate: "desc" },
      include: {
        assignments: {
          where: { driverId: driver.id },
          include: { student: true, school: true },
          orderBy: { pickupTime: "asc" },
        },
      },
    });

    const routeStops =
      plan?.assignments.map((assignment) => ({
        student: `${assignment.student.firstName} ${assignment.student.lastName}`,
        school: assignment.school?.name ?? "Unassigned",
        time: assignment.pickupTime,
        driver:
          driver.user.displayName ??
          [driver.user.firstName, driver.user.lastName].filter(Boolean).join(" ") ??
          "Driver",
        note: assignment.notes ?? "",
      })) ?? fallbackAssignments;

    return {
      dbStatus: "Connected to Neon.",
      driverName:
        driver.user.displayName ??
        [driver.user.firstName, driver.user.lastName].filter(Boolean).join(" ") ??
        "Driver",
      routeLabel: "Route",
      planDate: plan?.serviceDate ?? fallbackDate,
      routeStops,
    };
  } catch (error) {
    return {
      dbStatus: "Database connection failed. Using fallback data.",
      driverName: "Devon R.",
      routeLabel: "Route 2",
      planDate: fallbackDate,
      routeStops: fallbackAssignments,
    };
  }
};

export const getParentData = async () => {
  const prisma = getPrisma();
  if (!prisma) {
    return {
      dbStatus: "Database not connected.",
      studentName: "Maya Patel",
      schedule: [
        {
          date: fallbackDate,
          time: timeFromString("15:10"),
          school: "Northview Elementary",
          driver: "Devon R.",
          status: "On time",
        },
        {
          date: new Date("2026-02-01T00:00:00"),
          time: timeFromString("15:20"),
          school: "Northview Elementary",
          driver: "Devon R.",
          status: "Planned",
        },
        {
          date: new Date("2026-02-02T00:00:00"),
          time: timeFromString("15:25"),
          school: "Roosevelt Academy",
          driver: "Maria G.",
          status: "Planned",
        },
      ] as StudentScheduleItem[],
    };
  }

  try {
    const student = await prisma.student.findFirst({
      orderBy: { createdAt: "desc" },
      include: { school: true },
    });

    if (!student) {
      return {
        dbStatus: "Connected to Neon. No students yet.",
        studentName: "Student",
        schedule: [],
      };
    }

    const assignments = await prisma.pickupAssignment.findMany({
      where: {
        studentId: student.id,
        plan: { serviceDate: { gte: new Date() } },
      },
      include: {
        plan: true,
        school: true,
        driver: { include: { user: true } },
      },
      orderBy: { plan: { serviceDate: "asc" } },
      take: 6,
    });

    const schedule: StudentScheduleItem[] = assignments.map((assignment) => ({
      date: assignment.plan.serviceDate,
      time: assignment.pickupTime,
      school: assignment.school?.name ?? student.school?.name ?? "Unassigned",
      driver:
        assignment.driver?.user.displayName ??
        [assignment.driver?.user.firstName, assignment.driver?.user.lastName]
          .filter(Boolean)
          .join(" ") ??
        "Unassigned",
      status: assignment.status.replace("_", " "),
    }));

    return {
      dbStatus: "Connected to Neon.",
      studentName: `${student.firstName} ${student.lastName}`,
      schedule,
    };
  } catch (error) {
    return {
      dbStatus: "Database connection failed. Using fallback data.",
      studentName: "Maya Patel",
      schedule: [
        {
          date: fallbackDate,
          time: timeFromString("15:10"),
          school: "Northview Elementary",
          driver: "Devon R.",
          status: "On time",
        },
      ],
    };
  }
};

export const getAdminData = async () => {
  const prisma = getPrisma();
  if (!prisma) {
    return {
      dbStatus: "Database not connected.",
      sites: [
        { name: "Milpitas", students: 18, drivers: 4 },
        { name: "Fremont", students: 11, drivers: 3 },
      ],
      drivers: fallbackDriverCoverage.map((driver) => ({
        name: driver.driver,
        status: "Active",
        vehicle: "Vehicle TBD",
        sites: driver.schools,
      })),
      students: fallbackAssignments.map((assignment) => ({
        name: assignment.student,
        school: assignment.school,
        site: "Milpitas",
      })),
      plans: [
        { date: fallbackDate, site: "Milpitas", assignments: 18 },
        { date: fallbackDate, site: "Fremont", assignments: 11 },
      ],
    };
  }

  try {
    const [siteRows, driverRows, studentRows, planRows] = await Promise.all([
      prisma.site.findMany({
        select: {
          name: true,
          _count: { select: { students: true } },
          driverSites: { select: { driverId: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.driver.findMany({
        select: {
          user: {
            select: { displayName: true, firstName: true, lastName: true },
          },
          isActive: true,
          vehicle: { select: { label: true } },
          driverSites: { select: { site: { select: { name: true } } } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.student.findMany({
        select: {
          firstName: true,
          lastName: true,
          school: { select: { name: true } },
          site: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.pickupPlan.findMany({
        select: {
          serviceDate: true,
          site: { select: { name: true } },
          _count: { select: { assignments: true } },
        },
        orderBy: { serviceDate: "desc" },
        take: 6,
      }),
    ]);

    return {
      dbStatus: "Connected to Neon.",
      sites: siteRows.map((site) => ({
        name: site.name,
        students: site._count.students,
        drivers: site.driverSites.length,
      })),
      drivers: driverRows.map((driver) => ({
        name:
          driver.user.displayName ??
          [driver.user.firstName, driver.user.lastName].filter(Boolean).join(" ") ??
          "Driver",
        status: driver.isActive ? "Active" : "Inactive",
        vehicle: driver.vehicle?.label ?? "Vehicle TBD",
        sites: driver.driverSites.map((assignment) => assignment.site.name).join(", "),
      })),
      students: studentRows.map((student) => ({
        name: `${student.firstName} ${student.lastName}`,
        school: student.school?.name ?? "Unassigned",
        site: student.site?.name ?? "Unassigned",
      })),
      plans: planRows.map((plan) => ({
        date: plan.serviceDate,
        site: plan.site.name,
        assignments: plan._count.assignments,
      })),
    };
  } catch (error) {
    return {
      dbStatus: "Database connection failed. Using fallback data.",
      sites: [
        { name: "Milpitas", students: 18, drivers: 4 },
        { name: "Fremont", students: 11, drivers: 3 },
      ],
      drivers: fallbackDriverCoverage.map((driver) => ({
        name: driver.driver,
        status: "Active",
        vehicle: "Vehicle TBD",
        sites: driver.schools,
      })),
      students: fallbackAssignments.map((assignment) => ({
        name: assignment.student,
        school: assignment.school,
        site: "Milpitas",
      })),
      plans: [
        { date: fallbackDate, site: "Milpitas", assignments: 18 },
        { date: fallbackDate, site: "Fremont", assignments: 11 },
      ],
    };
  }
};
