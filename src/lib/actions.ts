"use server"

import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { AssignmentSchema, ClassSchema, ExamSchema, ParentSchema, ResultSchema, StudentSchema, Subjectschema, TeacherSchema, LessonSchema, parentSchema, studentSchema, teacherSchema } from "./formValidationSchema"
import prisma from "./prisma"
import { requireUser } from "./auth";
import { hashPassword } from "./password";

type CurrentState = { success: boolean, error: boolean, message?: string }


export const createSubject = async (
    currentState: CurrentState,
    data: Subjectschema
) => {
    await requireUser(["admin"]);
    try {
        await prisma.subject.create({
            data: {
                name: data.name,
                teachers: {
                    connect: data.teachers.map((teacherId) => ({ id: teacherId }))
                }
            },
        });

        // revalidatePath("/list/subjects")
        return { success: true, error: false }
    } catch (err) {
        console.log(err);
        return { success: false, error: true }
    }
};


export const updateSubject = async (
    currentState: CurrentState,
    data: Subjectschema
) => {
    await requireUser(["admin"]);
    try {
        await prisma.subject.update({
            where: {
                id: data.id
            },
            data: {
                name: data.name,
                teachers: {
                    set: data.teachers.map((teacherId) => ({ id: teacherId }))
                }
            },
        });

        // revalidatePath("/list/subjects")
        return { success: true, error: false }
    } catch (err) {
        console.log(err);
        return { success: false, error: true }
    }
};

export const deleteSubject = async (
    currentState: CurrentState,
    data: FormData
) => {
    await requireUser(["admin"]);
    const id = data.get("id") as string
    try {
        await prisma.subject.delete({
            where: {
                id: parseInt(id)
            },
        });

        // revalidatePath("/list/subjects")
        return { success: true, error: false }
    } catch (err) {
        console.log(err);
        return { success: false, error: true }
    }
};

export const createClass = async (
    currentState: CurrentState,
    data: ClassSchema
) => {
    await requireUser(["admin"]);
    try {
        await prisma.class.create({
            data
        });

        // revalidatePath("/list/class")
        return { success: true, error: false }
    } catch (err) {
        console.log(err);
        return { success: false, error: true }
    }
};


export const updateClass = async (
    currentState: CurrentState,
    data: ClassSchema
) => {
    await requireUser(["admin"]);
    try {
        await prisma.class.update({
            where: {
                id: data.id
            },
            data
        });

        // revalidatePath("/list/class")
        return { success: true, error: false }
    } catch (err) {
        console.log(err);
        return { success: false, error: true }
    }
};

export const deleteClass = async (
    currentState: CurrentState,
    data: FormData
) => {
    await requireUser(["admin"]);
    const id = data.get("id") as string
    try {
        await prisma.class.delete({
            where: {
                id: parseInt(id)
            },
        });

        // revalidatePath("/list/class")
        return { success: true, error: false }
    } catch (err) {
        console.log(err);
        return { success: false, error: true }
    }
};

type ProfileId = "teacherId" | "studentId" | "parentId";

async function updateProfileAccount(
    tx: Prisma.TransactionClient,
    role: "teacher" | "student" | "parent",
    profileKey: ProfileId,
    profileId: string,
    username: string,
    passwordHash?: string,
) {
    const account = await tx.authAccount.findFirst({
        where: { [profileKey]: profileId },
        select: { id: true },
    });

    if (account) {
        await tx.authAccount.update({
            where: { id: account.id },
            data: {
                username,
                ...(passwordHash && { passwordHash, failedAttempts: 0, lockedUntil: null, sessions: { deleteMany: {} } }),
            },
        });
    } else if (passwordHash) {
        await tx.authAccount.create({
            data: { role, [profileKey]: profileId, username, passwordHash },
        });
    }
}

export const createTeacher = async (
    currentState: CurrentState,
    input: TeacherSchema,
): Promise<CurrentState> => {
    await requireUser(["admin"]);
    const parsed = teacherSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: true, message: parsed.error.issues[0].message };

    const { id: _id, password, subjects, ...profile } = parsed.data;
    if (!password) return { success: false, error: true, message: "Enter a password for the teacher." };

    try {
        const passwordHash = await hashPassword(password);
        await prisma.teacher.create({
            data: {
                ...profile,
                id: randomUUID(),
                email: profile.email || null,
                phone: profile.phone || null,
                subjects: { connect: subjects?.map((id) => ({ id: Number(id) })) },
                account: { create: { username: profile.username, passwordHash, role: "teacher" } },
            },
        });
        return { success: true, error: false };
    } catch {
        return { success: false, error: true };
    }
};

export const updateTeacher = async (
    currentState: CurrentState,
    input: TeacherSchema,
): Promise<CurrentState> => {
    await requireUser(["admin"]);
    const parsed = teacherSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: true, message: parsed.error.issues[0].message };

    const { id, password, subjects, ...profile } = parsed.data;
    if (!id) return { success: false, error: true };

    try {
        const passwordHash = password ? await hashPassword(password) : undefined;
        await prisma.$transaction(async (tx) => {
            await tx.teacher.update({
                where: { id },
                data: {
                    ...profile,
                    email: profile.email || null,
                    phone: profile.phone || null,
                    subjects: { set: subjects?.map((subjectId) => ({ id: Number(subjectId) })) },
                },
            });
            await updateProfileAccount(tx, "teacher", "teacherId", id, profile.username, passwordHash);
        });
        return { success: true, error: false };
    } catch {
        return { success: false, error: true };
    }
};

export const deleteTeacher = async (currentState: CurrentState, data: FormData) => {
    await requireUser(["admin"]);
    try {
        await prisma.teacher.delete({ where: { id: data.get("id") as string } });
        return { success: true, error: false };
    } catch {
        return { success: false, error: true };
    }
};

export const createStudent = async (
    currentState: CurrentState,
    input: StudentSchema,
): Promise<CurrentState> => {
    await requireUser(["admin"]);
    const parsed = studentSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: true, message: parsed.error.issues[0].message };

    const { id: _id, password, ...profile } = parsed.data;
    try {
        const passwordHash = password ? await hashPassword(password) : undefined;
        return await prisma.$transaction(async (tx) => {
            const classItem = await tx.class.findUnique({
                where: { id: profile.classId },
                include: { _count: { select: { students: true } } },
            });
            if (!classItem || classItem._count.students >= classItem.capacity) {
                return { success: false, error: true, message: "Choose a class with an available seat." };
            }

            const signup = passwordHash ? null : await tx.authAccount.findFirst({
                where: { username: profile.username, role: "student", studentId: null },
                select: { id: true },
            });
            if (!passwordHash && !signup) {
                return { success: false, error: true, message: "Enter a password or use the username of a student who already signed up." };
            }

            const student = await tx.student.create({
                data: { ...profile, id: randomUUID(), email: profile.email || null, phone: profile.phone || null },
            });
            if (signup) {
                const { count } = await tx.authAccount.updateMany({
                    where: { id: signup.id, studentId: null },
                    data: { studentId: student.id },
                });
                if (!count) throw new Error("This signup already has a student profile.");
            } else if (passwordHash) {
                await tx.authAccount.create({
                    data: { username: profile.username, passwordHash, role: "student", studentId: student.id },
                });
            }
            return { success: true, error: false };
        }, { isolationLevel: "Serializable" });
    } catch {
        return { success: false, error: true };
    }
};

export const updateStudent = async (
    currentState: CurrentState,
    input: StudentSchema,
): Promise<CurrentState> => {
    await requireUser(["admin"]);
    const parsed = studentSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: true, message: parsed.error.issues[0].message };

    const { id, password, ...profile } = parsed.data;
    if (!id) return { success: false, error: true };

    try {
        const passwordHash = password ? await hashPassword(password) : undefined;
        await prisma.$transaction(async (tx) => {
            await tx.student.update({
                where: { id },
                data: { ...profile, email: profile.email || null, phone: profile.phone || null },
            });
            await updateProfileAccount(tx, "student", "studentId", id, profile.username, passwordHash);
        });
        return { success: true, error: false };
    } catch {
        return { success: false, error: true };
    }
};

export const deleteStudent = async (currentState: CurrentState, data: FormData) => {
    await requireUser(["admin"]);
    try {
        await prisma.student.delete({ where: { id: data.get("id") as string } });
        return { success: true, error: false };
    } catch {
        return { success: false, error: true };
    }
};

export const createParent = async (currentState: CurrentState, input: ParentSchema): Promise<CurrentState> => {
    await requireUser(["admin"]);
    const parsed = parentSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: true, message: parsed.error.issues[0].message };

    const { id: _id, password, students, ...profile } = parsed.data;
    if (!password) return { success: false, error: true, message: "Enter a password for the parent." };

    try {
        const passwordHash = await hashPassword(password);
        await prisma.parent.create({
            data: {
                ...profile,
                id: randomUUID(),
                email: profile.email || null,
                ...(students && { students: { connect: { id: students } } }),
                account: { create: { username: profile.username, passwordHash, role: "parent" } },
            },
        });
        return { success: true, error: false };
    } catch {
        return { success: false, error: true };
    }
};

export const updateParent = async (currentState: CurrentState, input: ParentSchema): Promise<CurrentState> => {
    await requireUser(["admin"]);
    const parsed = parentSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: true, message: parsed.error.issues[0].message };

    const { id, password, students, ...profile } = parsed.data;
    if (!id) return { success: false, error: true };

    try {
        const passwordHash = password ? await hashPassword(password) : undefined;
        await prisma.$transaction(async (tx) => {
            await tx.parent.update({
                where: { id },
                data: {
                    ...profile,
                    email: profile.email || null,
                    ...(students && { students: { connect: { id: students } } }),
                },
            });
            await updateProfileAccount(tx, "parent", "parentId", id, profile.username, passwordHash);
        });
        return { success: true, error: false };
    } catch {
        return { success: false, error: true };
    }
};

export const deleteParent = async (currentState: CurrentState, data: FormData) => {
    await requireUser(["admin"]);
    try {
        await prisma.parent.delete({ where: { id: data.get("id") as string } });
        return { success: true, error: false };
    } catch {
        return { success: false, error: true };
    }
};

export const createLesson = async (
    currentState: CurrentState,
    data: LessonSchema
) => {
    await requireUser(["admin"]);
    try {
        await prisma.lesson.create({
            data: {
                name: data.name,
                day: data.day,
                startTime: data.startTime,
                endTime: data.endTime,
                subjectId: data.subjectId,
                classId: data.classId,
                teacherId: data.teacherId,
            },
        });

        // revalidatePath("/list/lessons");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const updateLesson = async (
    currentState: CurrentState,
    data: LessonSchema
) => {
    await requireUser(["admin"]);
    try {
        await prisma.lesson.update({
            where: {
                id: data.id,
            },
            data: {
                name: data.name,
                day: data.day,
                startTime: data.startTime,
                endTime: data.endTime,
                subjectId: data.subjectId,
                classId: data.classId,
                teacherId: data.teacherId,
            },
        });

        // revalidatePath("/list/lessons");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const deleteLesson = async (
    currentState: CurrentState,
    data: FormData
) => {
    await requireUser(["admin"]);
    const id = data.get("id") as string;
    try {
        await prisma.lesson.delete({
            where: {
                id: parseInt(id),
            },
        });

        // revalidatePath("/list/lessons");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const createExam = async (
    currentState: CurrentState,
    data: ExamSchema
) => {
    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        if (role === "teacher") {
            const teacherLesson = await prisma.lesson.findFirst({
                where: {
                    teacherId: userId!,
                    id: data.lessonId,
                },
            });

            if (!teacherLesson) {
                return { success: false, error: true };
            }
        }

        await prisma.exam.create({
            data: {
                title: data.title,
                startTime: data.startTime,
                endTime: data.endTime,
                lessonId: data.lessonId,
            },
        });

        // revalidatePath("/list/subjects");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const updateExam = async (
    currentState: CurrentState,
    data: ExamSchema
) => {
    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        if (role === "teacher") {
            const teacherLesson = await prisma.lesson.findFirst({
                where: {
                    teacherId: userId!,
                    id: data.lessonId,
                },
            });

            if (!teacherLesson) {
                return { success: false, error: true };
            }
        }

        await prisma.exam.update({
            where: {
                id: data.id,
                ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
            },
            data: {
                title: data.title,
                startTime: data.startTime,
                endTime: data.endTime,
                lessonId: data.lessonId,
            },
        });

        // revalidatePath("/list/subjects");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const deleteExam = async (
    currentState: CurrentState,
    data: FormData
) => {
    const id = data.get("id") as string;

    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        await prisma.exam.delete({
            where: {
                id: parseInt(id),
                ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
            },
        });

        // revalidatePath("/list/subjects");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};



export const createAssignment = async (
    currentState: CurrentState,
    data: AssignmentSchema
) => {
    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        if (role === "teacher") {
            const teacherLesson = await prisma.lesson.findFirst({
                where: {
                    teacherId: userId!,
                    id: data.lessonId,
                },
            });

            if (!teacherLesson) {
                return { success: false, error: true };
            }
        }

        await prisma.assignment.create({
            data: {
                title: data.title,
                startDate: data.startDate,
                dueDate: data.dueDate,
                lessonId: data.lessonId,
            },
        });

        // revalidatePath("/list/assignments");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const updateAssignment = async (
    currentState: CurrentState,
    data: AssignmentSchema
) => {
    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        if (role === "teacher") {
            const teacherLesson = await prisma.lesson.findFirst({
                where: {
                    teacherId: userId!,
                    id: data.lessonId,
                },
            });

            if (!teacherLesson) {
                return { success: false, error: true };
            }
        }

        await prisma.assignment.update({
            where: {
                id: data.id,
                ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
            },
            data: {
                title: data.title,
                startDate: data.startDate,
                dueDate: data.dueDate,
                lessonId: data.lessonId,
            },
        });

        // revalidatePath("/list/assignments");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const deleteAssignment = async (
    currentState: CurrentState,
    data: FormData
) => {
    const id = data.get("id") as string;

    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        await prisma.assignment.delete({
            where: {
                id: parseInt(id),
                ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
            },
        });

        // revalidatePath("/list/assignments");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const createResult = async (
    currentState: CurrentState,
    data: ResultSchema
) => {
    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        if (role === "teacher") {
            const teacherLesson = await prisma.lesson.findFirst({
                where: {
                    teacherId: userId!,
                    OR: [
                        { exams: { some: { id: data.examId || 0 } } },
                        { assignments: { some: { id: data.assignmentId || 0 } } }
                    ]
                },
            });

            if (!teacherLesson) {
                return { success: false, error: true };
            }
        }

        await prisma.result.create({
            data: {
                score: data.score,
                studentId: data.studentId,
                examId: data.examId ? data.examId : null,
                assignmentId: data.assignmentId ? data.assignmentId : null,
            },
        });

        // revalidatePath("/list/results");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const updateResult = async (
    currentState: CurrentState,
    data: ResultSchema
) => {
    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        if (role === "teacher") {
            const teacherLesson = await prisma.lesson.findFirst({
                where: {
                    teacherId: userId!,
                    OR: [
                        { exams: { some: { id: data.examId || 0 } } },
                        { assignments: { some: { id: data.assignmentId || 0 } } }
                    ]
                },
            });

            if (!teacherLesson) {
                return { success: false, error: true };
            }
        }

        await prisma.result.update({
            where: {
                id: data.id,
                ...(role === "teacher" ? {
                    OR: [
                        { exam: { lesson: { teacherId: userId! } } },
                        { assignment: { lesson: { teacherId: userId! } } },
                    ],
                } : {}),
            },
            data: {
                score: data.score,
                studentId: data.studentId,
                examId: data.examId ? data.examId : null,
                assignmentId: data.assignmentId ? data.assignmentId : null,
            },
        });

        // revalidatePath("/list/results");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};

export const deleteResult = async (
    currentState: CurrentState,
    data: FormData
) => {
    const id = data.get("id") as string;

    const { userId, role } = await requireUser(["admin", "teacher"]);

    try {
        await prisma.result.delete({
            where: {
                id: parseInt(id),
                ...(role === "teacher" ? { 
                    OR: [
                        { exam: { lesson: { teacherId: userId! } } },
                        { assignment: { lesson: { teacherId: userId! } } }
                    ]
                } : {}),
            },
        });

        // revalidatePath("/list/results");
        return { success: true, error: false };
    } catch (err) {
        console.log(err);
        return { success: false, error: true };
    }
};
