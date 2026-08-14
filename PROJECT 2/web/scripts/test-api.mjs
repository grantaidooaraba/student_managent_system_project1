import fs from "node:fs";
import { SignJWT } from "jose";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((line) => /^[A-Z_]+=.*/.test(line))
    .map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index), line.slice(index + 1).replace(/^"|"$/g, "")];
    })
);
const secret = new TextEncoder().encode(env.SESSION_SECRET);
const base = "http://localhost:3000";

async function token(user) {
  return new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(secret);
}

async function request(path, user) {
  const headers = user ? { cookie: `sms_session=${await token(user)}` } : {};
  const response = await fetch(`${base}${path}`, { headers });
  return { path, status: response.status };
}

const student = { userId: 1, email: "student-test@example.edu", fullName: "Student Test", role: "student", studentId: "22302628", lecturerId: null };
const lecturer = { userId: 2, email: "lecturer-test@example.edu", fullName: "Lecturer Test", role: "lecturer", studentId: null, lecturerId: "LEC001" };
const admin = { userId: 3, email: "admin-test@example.edu", fullName: "Admin Test", role: "admin", studentId: null, lecturerId: null };

const results = await Promise.all([
  request("/api/students", null),
  request("/api/students/22302628", student),
  request("/api/students/22302629", student),
  request("/api/outstanding-fees", student),
  request("/api/payments", student),
  request("/api/lecturer-course-assignments", student),
  request("/api/enrollments", lecturer),
  request("/api/students", admin),
  request("/api/outstanding-fees", admin),
  request("/api/lecturer-ta-assignments", admin),
]);

const expected = [401, 200, 403, 200, 200, 403, 200, 200, 200, 200];
for (let index = 0; index < results.length; index += 1) {
  if (results[index].status !== expected[index]) {
    throw new Error(`${results[index].path}: expected ${expected[index]}, received ${results[index].status}`);
  }
}
console.table(results);
