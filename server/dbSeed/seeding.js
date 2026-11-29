// Usage: npm run seed   (idempotent: upserts by name/email, never deletes)
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");


const roles = [
  { name: "admin", alias: "Admin" },
  { name: "project lead", alias: "Project Lead" },
  { name: "teamlead", alias: "Team Lead" },
  { name: "employee", alias: "Employee" },
];
const departments = [
  { name: "software development", alias: "Software Development" },
  { name: "ai", alias: "Artificial Intelligence" },
  { name: "testing", alias: "Testing" },
];
const designations = ["Software Engineer", "Team Lead Software Engineer", "Project Manager", "Associate Software Engineer"];

const users = [
  { email: "admin@portal.gmail.com", password: "Admin", role: "admin", firstName: "Admin", lastName: "User", empId: "900001", designation: "Project Manager" },
  { email: "projectlead@portal.gmail.com", password: "ProjectLead", role: "project lead", firstName: "Project", lastName: "Lead", empId: "900002", designation: "Team Lead Software Engineer" },
  { email: "teamlead@portal.gmail.com", password: "Teamlead", role: "teamlead", firstName: "Team", lastName: "Lead", empId: "900003", designation: "Team Lead Software Engineer" },
  { email: "useremployee@portal.gmail.com", password: "Useremployee", role: "employee", firstName: "Test", lastName: "Employee", empId: "900004", designation: "Software Engineer" },
];
// Accounts from the earlier seed version; removed so only the "User Access" accounts remain.
const legacyEmails = ["admin@test.com", "lead@test.com", "teamlead@test.com", "employee@test.com"];

(async () => {
  await mongoose.connect(process.env.DB_URL);
  const db = mongoose.connection;
  const col = (n) => db.collection(n);
  const now = new Date();
  const zero = new mongoose.Types.ObjectId("000000000000000000000000");
  const base = { createdBy: zero, updatedBy: zero, createdAt: now, updatedAt: now };

  const roleId = {};
  for (const r of roles) {
    // `title` is what the Role schema defines; `name` is what the client reads.
    await col("roles").updateOne({ name: r.name }, { $set: { title: r.alias, alias: r.alias, name: r.name }, $setOnInsert: base }, { upsert: true });
    roleId[r.name] = (await col("roles").findOne({ name: r.name }))._id;
  }
  const deptId = {};
  for (const d of departments) {
    await col("departments").updateOne({ name: d.name }, { $set: d, $setOnInsert: base }, { upsert: true });
    deptId[d.name] = (await col("departments").findOne({ name: d.name }))._id;
  }
  const desigId = {};
  for (const n of designations) {
    await col("designations").updateOne({ name: n }, { $set: { name: n }, $setOnInsert: base }, { upsert: true });
    desigId[n] = (await col("designations").findOne({ name: n }))._id;
  }
  await col("users").deleteMany({ email: { $in: legacyEmails } });
  for (const u of users) {
    const { role, designation, password: plain, ...rest } = u;
    const password = await bcrypt.hash(plain, 12);
    await col("users").updateOne(
      { email: u.email },
      {
        $set: {
          ...rest, password, role: roleId[role], designation: desigId[designation],
          department: deptId["software development"], gender: "Male", nid: "1111111111",
          isActive: true, isEmailVerified: true, isMFAEnabled: false, isPermissionChanged: false,
          isSuperAdmin: role === "admin", isProfileUpdate: false,
          joiningDate: now, imagePath: "https://cdn-icons-png.flaticon.com/512/21/21104.png",
        },
        $setOnInsert: base,
      },
      { upsert: true }
    );
  }
  console.log("Seeded. Logins:");
  users.forEach((u) => console.log(`  ${u.email} / ${u.password}  (${u.role})`));
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
