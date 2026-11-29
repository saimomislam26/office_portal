// Usage: npm run seed:dummy  (run `npm run seed` first for roles/departments/base users)
// Generates demo data spread over the last 6 months. Every document it creates carries
// isDummy:true, so re-running removes the previous demo data and regenerates it.
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { ObjectId } = mongoose.Types;

let seed = 42; // deterministic pseudo-random so reruns look the same
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const at = (d, h, m = 0) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const monthsAgo = (n, day = 1) => { const x = new Date(); x.setMonth(x.getMonth() - n, day); x.setHours(0, 0, 0, 0); return x; };

const extraUsers = [
  ["Rahim", "Uddin", "male"], ["Karim", "Hossain", "male"], ["Nusrat", "Jahan", "female"], ["Tanvir", "Ahmed", "male"],
  ["Sadia", "Islam", "female"], ["Fahim", "Rahman", "male"], ["Mim", "Akter", "female"], ["Arif", "Chowdhury", "male"],
];

(async () => {
  await mongoose.connect(process.env.DB_URL);
  const db = mongoose.connection;
  const c = (n) => db.collection(n);
  const zero = new ObjectId("000000000000000000000000");
  const stamp = () => ({ isDummy: true, createdBy: zero, updatedBy: zero, createdAt: new Date(), updatedAt: new Date() });

  for (const n of ["attendences", "holidays", "leaverequests", "leaves", "projects", "subprojects", "projecttasks", "knowledgeshareings", "knowledgecategories", "contributions"])
    await c(n).deleteMany({ isDummy: true });
  await c("users").deleteMany({ isDummy: true });

  const roles = Object.fromEntries((await c("roles").find().toArray()).map((r) => [r.name, r._id]));
  if (!roles.admin) throw new Error("Run `npm run seed` first.");
  const depts = await c("departments").find().toArray();
  const desigs = await c("designations").find().toArray();
  const base = await c("users").find({ email: /@portal\.gmail\.com$/ }).toArray();
  const admin = base.find((u) => u.email.startsWith("admin"));
  const lead = base.find((u) => u.email.startsWith("projectlead"));
  const teamlead = base.find((u) => u.email.startsWith("teamlead"));

  // ---- extra employees
  const password = await bcrypt.hash("Employee@123", 10);
  const newUsers = extraUsers.map(([firstName, lastName, gender], i) => ({
    _id: new ObjectId(), email: `${firstName.toLowerCase()}@portal.gmail.com`, password, role: roles.employee,
    firstName, lastName, gender: gender === "male" ? "Male" : "Female", empId: String(910001 + i), nid: "1111111111",
    designation: pick(desigs)._id, department: pick(depts)._id, isActive: true, isEmailVerified: true, isMFAEnabled: false,
    isPermissionChanged: false, isSuperAdmin: false, isProfileUpdate: false, personalPhone: `01711${between(100000, 999999)}`,
    bloodGroup: pick(["A+", "B+", "O+", "AB+"]), joiningDate: monthsAgo(between(8, 30)),
    imagePath: "https://cdn-icons-png.flaticon.com/512/21/21104.png", ...stamp(),
  }));
  await c("users").insertMany(newUsers);
  const everyone = [...base, ...newUsers];
  const employees = [...base.filter((u) => u.email.startsWith("useremployee")), ...newUsers];

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const horizon = new Date(today.getFullYear(), today.getMonth() + 4, 0); // last day of the month 3 months ahead (Feb 2027)

  // ---- holidays (spread across the 6-month window)
  const hol = [["Pohela Boishakh", 2], ["May Day", 3], ["Eid ul-Fitr", 5], ["Buddha Purnima", 4], ["Eid ul-Adha", 3], ["Independence Day", 1], ["Victory Day", 0], ["Ashura", 2]];
  const holidays = [];
  for (let m = 5; m >= -3; m--) {
    const [holidayName, off] = hol[(5 - m + 8) % hol.length];
    const date = monthsAgo(m, 8 + off * 3);
    holidays.push({ holidayName, date, startDate: date, endDate: addDays(date, off > 2 ? 1 : 0), ...stamp() });
  }
  { const d = new Date(horizon.getFullYear(), horizon.getMonth(), 21); holidays.push({ holidayName: "International Mother Language Day", date: d, startDate: d, endDate: d, ...stamp() }); }
  await c("holidays").insertMany(holidays);
  const holidayKeys = new Set(holidays.map((h) => h.date.toDateString()));

  // ---- attendance: last ~6 months of weekdays for everyone
  const att = [];
  for (const u of everyone) {
    for (let d = addDays(monthsAgo(5), 0); d <= horizon; d = addDays(d, 1)) {
      const dow = d.getDay();
      if (dow === 0 || dow === 6 || holidayKeys.has(d.toDateString())) continue;
      if (rnd() < 0.06) continue; // absent
      const isToday = d.getTime() === today.getTime();
      const inH = rnd() < 0.15 ? between(10, 11) : between(8, 9);
      const checkIn = at(d, inH, between(0, 59));
      const half = rnd() < 0.05;
      const checkOut = isToday ? undefined : at(d, half ? 13 : between(17, 19), between(0, 59));
      att.push({
        userId: u._id, checkInTime: checkIn, ...(checkOut && { checkOutTime: checkOut }),
        status: [half ? "HD" : rnd() < 0.25 ? "WFH" : "WAO"], comments: "", isModified: false, ...stamp(),
      });
    }
  }
  await c("attendences").insertMany(att);

  // ---- leave balances (current "leave year" starts 1 March, like the app)
  const yStart = new Date(`03/01/${today.getMonth() >= 2 ? today.getFullYear() : today.getFullYear() - 1}`);
  const boards = [];
  for (const u of everyone) for (const [leaveCategory, leaveAmount] of [["general", 12], ["sick", 10]])
    boards.push({ userId: u._id, leaveCategory, leaveAmount, yearStartDate: yStart, yearEndDate: addDays(new Date(yStart.getFullYear() + 1, 1, 28), 0), ...stamp() });
  await c("leaves").insertMany(boards);

  // ---- leave requests across months with mixed statuses
  const reasons = { Casual: ["Family function", "Personal work", "Visiting hometown", "Bank & paperwork"], Sick: ["Fever", "Stomach pain", "Doctor appointment", "Seasonal flu"] };
  const reqs = [];
  for (let m = 5; m >= -3; m--) for (const u of employees) {
    if (rnd() < 0.55) continue;
    const leaveType = rnd() < 0.5 ? "Casual" : "Sick";
    let startDate = monthsAgo(m, between(2, 24));
    while ([0, 6].includes(startDate.getDay())) startDate = addDays(startDate, 1);
    const totalDay = between(1, 3);
    const endDate = addDays(startDate, totalDay - 1);
    const future = startDate > today;
    const outcome = future || m === 0 ? pick(["Pending", "Pending", "Approved"]) : pick(["Approved", "Approved", "Approved", "Declined"]);
    reqs.push({
      userId: u._id, leaveType, startDate, endDate, totalDay, leaveReason: pick(reasons[leaveType]),
      approvedByLeader: [{ tId: teamlead._id, isApproved: outcome }],
      approvedBySuperVisor: [{ sId: lead._id, isApproved: outcome }],
      isAllLeaderApproved: outcome === "Approved", isAllSuperVisorApproved: outcome === "Approved",
      isAdminApproved: outcome, apporovedAdminId: admin._id,
      isDeclined: outcome === "Declined", isFullyApproved: outcome === "Approved", ...stamp(),
    });
  }
  await c("leaverequests").insertMany(reqs);

  // ---- projects, sub projects and tasks
  const projDefs = [
    ["Customer Portal Revamp", "NSL-CPR", "Acme Corp", 5, 1, true], ["Mobile Banking App", "NSL-MBA", "FinSecure Ltd", 4, 4, true],
    ["HR Analytics Dashboard", "NSL-HRA", "Internal", 3, 2, true], ["E-Commerce Platform", "NSL-ECP", "ShopEase", 6, -1, true],
    ["AI Chat Assistant", "NSL-AIC", "Nova Labs", 2, 6, true], ["Legacy ERP Migration", "NSL-ERP", "Heritage Mfg", 6, -4, false],
  ];
  const taskTitles = ["Design landing screens", "Set up CI pipeline", "Build login API", "Fix pagination bug", "Write test cases", "Research vector DB",
    "Sprint planning meeting", "Dashboard charts", "Optimise SQL queries", "Integrate payment gateway", "Refactor auth module", "Prepare release notes"];
  const types = ["feature", "bug", "test", "research", "meeting", "design", "others"];
  const projects = [], subs = [], tasks = [];
  for (const [projectName, projectCode, projectOwner, startAgo, endIn, isCurrentlyActive] of projDefs) {
    const members = [...employees].sort(() => rnd() - 0.5).slice(0, between(3, 6)).map((u) => u._id);
    const p = {
      _id: new ObjectId(), projectName, projectCode, projectOwner, projectDescription: `${projectName} for ${projectOwner}: planning, delivery and support.`,
      projectSuperVisor: [lead._id], projectLead: [teamlead._id], projectMembers: members,
      superVisorTime: 2, leadTime: 4, memberTime: 8, projectStartTime: monthsAgo(startAgo), projectEndTime: monthsAgo(-endIn), isCurrentlyActive, ...stamp(),
    };
    projects.push(p);
    const phases = ["Discovery & Design", "Backend Services", "Frontend Build", "QA & Release"];
    phases.forEach((phase, i) => {
      const s = i + 1;
      const done = !isCurrentlyActive || (s === 1 && startAgo >= 3); // early phases of older projects are finished
      const sp = {
        _id: new ObjectId(), projectName: `${projectName} - ${phase}`, projectCode: `${projectCode}-P${s}`, projectOwner, projectId: projectCode, // app links sub projects to the parent by projectCode
        projectDescription: `${phase} for ${projectName}.`, projectSuperVisor: p.projectSuperVisor, projectLead: p.projectLead,
        projectMembers: members.slice(0, between(2, members.length)),
        superVisorTime: 1, leadTime: 2, memberTime: 4,
        projectStartTime: monthsAgo(Math.max(startAgo - i, 0), 1), projectEndTime: monthsAgo(-endIn + (3 - i), 15),
        isCurrentlyActive: !done, ...stamp(),
      };
      subs.push(sp);
      for (let t = 0; t < 5; t++) {
        const st = monthsAgo(between(0, Math.max(startAgo - i, 1)), between(1, 25));
        tasks.push({
          taskName: pick(taskTitles), projectId: sp._id, projectCode: sp.projectCode, assignedMembers: [pick(sp.projectMembers)], startTime: st, endTime: addDays(st, between(2, 12)),
          totalHour: between(4, 40), progess: done ? 100 : between(0, 100), taskType: pick(types), priority: pick(["high", "medium", "low"]),
          status: done ? "done" : pick(["todo", "in progress", "in progress", "done", "pause"]), additionalNotes: "Demo sub-project task", ...stamp(),
        });
      }
      if (!done) for (let t = 0; t < 4; t++) { // upcoming work scheduled over the next 3 months
        const st = monthsAgo(-between(0, 3), between(1, 26));
        tasks.push({
          taskName: pick(taskTitles), projectId: sp._id, projectCode: sp.projectCode, assignedMembers: [pick(sp.projectMembers)], startTime: st, endTime: addDays(st, between(3, 14)),
          totalHour: between(8, 48), progess: st > today ? 0 : between(0, 40), taskType: pick(types), priority: pick(["high", "medium", "low"]),
          status: st > today ? "todo" : "in progress", additionalNotes: "Upcoming demo task", ...stamp(),
        });
      }
    });
    for (let t = 0; t < 8; t++) {
      const start = monthsAgo(between(0, Math.max(startAgo - 1, 1)), between(1, 25));
      tasks.push({
        taskName: pick(taskTitles), projectId: p._id, projectCode, assignedMembers: [pick(members)], startTime: start, endTime: addDays(start, between(2, 12)),
        totalHour: between(4, 40), progess: between(0, 100), taskType: pick(types), priority: pick(["high", "medium", "low"]),
        status: pick(["todo", "in progress", "in progress", "done", "done", "pause"]), additionalNotes: "Demo task", ...stamp(),
      });
    }
  }
  await c("projects").insertMany(projects);
  await c("subprojects").insertMany(subs);
  await c("projecttasks").insertMany(tasks);

  // ---- planner contributions: hours logged per user / sub project / month (Planner page reads these)
  const contribs = [];
  for (const u of everyone) {
    const mine = [...subs].sort(() => rnd() - 0.5).slice(0, 4); // each person works on 4 sub projects
    const bucket = {};
    for (let d = monthsAgo(5); d <= horizon; d = addDays(d, 1)) {
      if ([0, 6].includes(d.getDay()) || holidayKeys.has(d.toDateString()) || rnd() < 0.12) continue;
      const sp = pick(mine);
      const hours = between(1, 7), mins = pick([0, 15, 30, 45]);
      const month = `${d.getMonth() + 1}-${d.getFullYear()}`;
      const key = `${sp.projectCode}|${month}`;
      (bucket[key] ||= { sp, month, entries: [] }).entries.push({ date: `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`, contribution: `${hours}:${String(mins).padStart(2, "0")}` });
    }
    for (const { sp, month, entries } of Object.values(bucket))
      contribs.push({ userId: u._id, projectCode: sp.projectId, subProjectCode: sp.projectCode, dateAndContribution: entries, month, ...stamp() });
  }
  await c("contributions").insertMany(contribs);

  // ---- knowledge sharing
  const cats = ["AI", "Web Development", "DevOps", "Leadership", "Soft Skills"].map((categoryName) => ({ _id: new ObjectId(), categoryName, ...stamp() }));
  await c("knowledgecategories").insertMany(cats);
  const kTitles = [["Intro to Vector Databases", "video"], ["Clean Code Habits", "blog"], ["CI/CD with GitHub Actions", "video"], ["Running Effective Standups", "blog"],
    ["React Performance Tips", "blog"], ["Docker for Beginners", "video"], ["Giving Feedback That Lands", "blog"], ["Prompt Engineering Basics", "video"], ["Estimating Work Realistically", "blog"]];
  const kn = kTitles.map(([title, knowledgeType], i) => {
    const a = pick(everyone); const cat = pick(cats); const when = monthsAgo(i % 6, between(1, 27));
    return {
      author: [{ name: `${a.firstName} ${a.lastName || ""}`.trim(), oId: String(a._id) }], title, knowledgeType,
      knowledgeCategory: pick(["general", "management", "course"]), thumbailLinks: "", categories: [{ name: cat.categoryName, oId: String(cat._id) }],
      description: `<p>${title}: a short ${knowledgeType === "video" ? "walkthrough" : "article"} shared with the team.</p>`, isActive: true,
      isDummy: true, createdBy: admin._id, updatedBy: admin._id, createdAt: when, updatedAt: when,
    };
  });
  await c("knowledgeshareings").insertMany(kn);

  console.log({ users: newUsers.length, attendance: att.length, holidays: holidays.length, leaveRequests: reqs.length, projects: projects.length, subProjects: subs.length, tasks: tasks.length, contributions: contribs.length, knowledge: kn.length });
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
