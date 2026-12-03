import "dotenv/config";
import { randomBytes } from "node:crypto";
import { Prisma, UserSex } from "@prisma/client";
import cohort from "../data/oulad-bbb-2014j.json";
import { ouladClassName, ouladCourseDate } from "../src/lib/oulad";
import { hashPassword } from "../src/lib/password";
import prisma from "../src/lib/prisma";

const prefix = "oulad-bbb-2014j";
const teacherId = `${prefix}-teacher`;
const teacherUsername = "oulad-teacher";
const studentUsername = "oulad-student";
const parentUsername = "oulad-parent";
const unspecified = "Unavailable";
const placeholderBirthday = new Date("1970-01-01T12:00:00Z");

const previewAccounts = [
    { username: teacherUsername, role: "teacher", teacherId },
    { username: studentUsername, role: "student", studentId: `${prefix}-student-01` },
    { username: parentUsername, role: "parent", parentId: `${prefix}-parent-01` },
] satisfies Omit<Prisma.AuthAccountUncheckedCreateInput, "passwordHash">[];

async function saveAssignment(
    tx: Prisma.TransactionClient,
    lessonId: number,
    assessment: typeof cohort.assessments[number],
    index: number,
) {
    const title = `BBB · Tutor-marked assessment ${index + 1}`;
    const startDate = ouladCourseDate(0);
    const dueDate = ouladCourseDate(assessment.dueDay);
    const existing = await tx.assignment.findFirst({ where: { lessonId, title }, select: { id: true } });
    return existing
        ? tx.assignment.update({ where: { id: existing.id }, data: { dueDate, startDate } })
        : tx.assignment.create({ data: { title, dueDate, startDate, lessonId } });
}

async function main() {
    const accountCandidates = await Promise.all(previewAccounts.map(async (account) => {
        const password = randomBytes(18).toString("base64url");
        return { account, password, passwordHash: await hashPassword(password) };
    }));

    const credentials = await prisma.$transaction(async (tx) => {
        const teacher = await tx.teacher.upsert({
            where: { id: teacherId },
            create: {
                id: teacherId, username: teacherUsername, name: "Preview", surname: "Instructor",
                address: unspecified, bloodType: unspecified, birthday: placeholderBirthday, sex: UserSex.FEMALE,
            },
            update: {},
        });
        const subject = await tx.subject.upsert({
            where: { name: "Open University module BBB" },
            create: { name: "Open University module BBB", teachers: { connect: { id: teacher.id } } },
            update: { teachers: { connect: { id: teacher.id } } },
        });
        const grade = await tx.grade.upsert({ where: { level: 1 }, create: { level: 1 }, update: {} });
        const course = await tx.class.upsert({
            where: { name: ouladClassName },
            create: { name: ouladClassName, gradeId: grade.id, capacity: cohort.learners.length, supervisorId: teacher.id },
            update: {},
        });

        const timetable = [
            { name: "BBB study session", day: "MONDAY", date: "2026-01-05" },
            { name: "BBB assignment workshop", day: "THURSDAY", date: "2026-01-08" },
        ] as const;
        const lessons = [];
        for (const slot of timetable) {
            const existing = await tx.lesson.findFirst({
                where: { name: slot.name, classId: course.id, teacherId: teacher.id },
            });
            const lesson = existing ?? await tx.lesson.create({
                data: {
                    name: slot.name, classId: course.id, teacherId: teacher.id, subjectId: subject.id, day: slot.day,
                    startTime: new Date(`${slot.date}T09:00:00Z`),
                    endTime: new Date(`${slot.date}T10:00:00Z`),
                },
            });
            lessons.push(lesson);
        }

        const assignments = [];
        for (let index = 0; index < cohort.assessments.length; index++) {
            assignments.push(await saveAssignment(tx, lessons[0].id, cohort.assessments[index], index));
        }

        const learners = cohort.learners.map((record, index) => {
            const label = String(index + 1).padStart(2, "0");
            const parent: Prisma.ParentCreateManyInput = {
                id: `${prefix}-parent-${label}`,
                username: index === 0 ? parentUsername : `oulad-parent-${label}`,
                name: "Preview guardian", surname: label, address: unspecified, phone: `Unavailable (${prefix}-${label})`,
            };
            const student: Prisma.StudentCreateManyInput = {
                id: `${prefix}-student-${label}`,
                username: index === 0 ? studentUsername : `oulad-learner-${label}`,
                name: "Learner", surname: label, address: unspecified, bloodType: unspecified,
                birthday: placeholderBirthday, classId: course.id, gradeId: grade.id, parentId: parent.id,
                sex: record.sex === "MALE" ? UserSex.MALE : UserSex.FEMALE,
            };
            return { parent, student, scores: record.scores };
        });
        await tx.parent.createMany({ data: learners.map(({ parent }) => parent), skipDuplicates: true });
        await tx.student.createMany({ data: learners.map(({ student }) => student), skipDuplicates: true });

        const studentIds = learners.map(({ student }) => student.id);
        const assignmentIds = assignments.map(({ id }) => id);
        const studentCount = await tx.student.count({ where: { id: { in: studentIds } } });
        if (studentCount !== learners.length) {
            throw new Error("An imported learner username belongs to another profile.");
        }

        const existingResults = await tx.result.findMany({
            where: { studentId: { in: studentIds }, assignmentId: { in: assignmentIds } },
            orderBy: { id: "asc" },
            select: { id: true, studentId: true, assignmentId: true, score: true },
        });
        const byAssignment = new Map(existingResults.reverse().map((result) => [
            `${result.studentId}:${result.assignmentId}`, result,
        ]));
        const newResults: Prisma.ResultCreateManyInput[] = [];
        for (const { student, scores } of learners) {
            for (let index = 0; index < assignments.length; index++) {
                const assignmentId = assignments[index].id;
                const score = scores[index];
                const existing = byAssignment.get(`${student.id}:${assignmentId}`);
                if (!existing) {
                    newResults.push({ studentId: student.id, assignmentId, score });
                } else if (existing.score !== score) {
                    await tx.result.update({ where: { id: existing.id }, data: { score } });
                }
            }
        }
        if (newResults.length) await tx.result.createMany({ data: newResults });

        const logins = [];
        for (const { account, password, passwordHash } of accountCandidates) {
            const existing = await tx.authAccount.findUnique({ where: { username: account.username } });
            if (existing && (
                existing.role !== account.role
                || existing.teacherId !== (account.teacherId ?? null)
                || existing.studentId !== (account.studentId ?? null)
                || existing.parentId !== (account.parentId ?? null)
            )) {
                throw new Error(`Username "${account.username}" belongs to a different profile.`);
            }
            if (!existing) {
                await tx.authAccount.create({ data: { ...account, passwordHash } });
            }
            logins.push({ role: account.role, username: account.username, password: existing ? null : password });
        }
        return logins;
    }, { isolationLevel: "Serializable", timeout: 60000 });

    console.log(JSON.stringify({
        className: ouladClassName,
        learners: cohort.learners.length,
        assignments: cohort.assessments.length,
        marks: cohort.learners.length * cohort.assessments.length,
        credentials,
    }, null, 2));
}

main()
    .catch((error: unknown) => {
        console.error(error instanceof Prisma.PrismaClientKnownRequestError
            ? `OULAD import rolled back (${error.code}).`
            : error instanceof Error ? error.message : "OULAD import failed.");
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
