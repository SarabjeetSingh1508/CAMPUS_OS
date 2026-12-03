import z from "zod";
import { passwordSchema, usernameSchema } from "./auth-validation";

export const subjectschema = z.object({
    id: z.coerce.number().optional(),
    name: z.string().min(1, { message: 'Subject name is required!' }),
    teachers: z.array(z.string()), // teacher id
});

export type Subjectschema = z.infer<typeof subjectschema>



export const classSchema = z.object({
    id: z.coerce.number().optional(),
    name: z.string().min(1, { message: 'Class name is required!' }),
    capacity: z.coerce.number().min(1, { message: 'Capacity name is required!' }),
    gradeId: z.coerce.number().min(1, { message: 'Grade name is required!' }),
    supervisorId: z.coerce.string().optional(),
});

export type ClassSchema = z.infer<typeof classSchema>



export const teacherSchema = z.object({
    id: z.string().optional(),
    username: usernameSchema,
    password: passwordSchema.optional().or(z.literal("")),
    name: z.string().min(1, { message: 'First Name is required!' }),
    surname: z.string().min(1, { message: 'Last Name is required!' }),
    email: z
        .string()
        .email({ message: "Invalid email address!" })
        .optional()
        .or(z.literal("")),
    phone: z.string().optional(),
    address: z.string(),
    img: z.string().optional(),
    bloodType: z.string().min(1, { message: 'Blood Type Name is required!' }),
    birthday: z.coerce.date({ message: 'Birthday Name is required!' }),
    sex: z.enum(["MALE", "FEMALE"], { message: "Sex is required!" }),
    subjects: z.array(z.string()).optional(), // subject ids
});

export type TeacherSchema = z.infer<typeof teacherSchema>



export const studentSchema = z.object({
    id: z.string().optional(),
    username: usernameSchema,
    password: passwordSchema.optional().or(z.literal("")),
    name: z.string().min(1, { message: "First name is required!" }),
    surname: z.string().min(1, { message: "Last name is required!" }),
    email: z
        .string()
        .email({ message: "Invalid email address!" })
        .optional()
        .or(z.literal("")),
    phone: z.string().optional(),
    address: z.string(),
    img: z.string().optional(),
    bloodType: z.string().min(1, { message: "Blood Type is required!" }),
    birthday: z.coerce.date({ message: "Birthday is required!" }),
    sex: z.enum(["MALE", "FEMALE"], { message: "Sex is required!" }),
    gradeId: z.coerce.number().min(1, { message: "Grade is required!" }),
    classId: z.coerce.number().min(1, { message: "Class is required!" }),
    parentId: z.string().min(1, { message: "Parent Id is required!" }),
});

export type StudentSchema = z.infer<typeof studentSchema>;



export const parentSchema = z.object({
    id: z.string().optional(),
    username: usernameSchema,
    password: passwordSchema.optional().or(z.literal("")),
    name: z.string().min(1, { message: "First name is required!" }),
    surname: z.string().min(1, { message: "Last name is required!" }),
    email: z
        .string()
        .email({ message: "Invalid email address!" })
        .optional()
        .or(z.literal("")),
    phone: z.string().min(1, { message: "Phone is required!" }),
    address: z.string(),
    students: z.string().optional(),
});

export type ParentSchema = z.infer<typeof parentSchema>;



export const lessonSchema = z.object({
    id: z.coerce.number().optional(),
    name: z.string().min(1, { message: "Subject name is required!" }),
    day: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"], { message: "Day is required!" }),
    startTime: z.coerce.date({ message: "Start time is required!" }),
    endTime: z.coerce.date({ message: "End time is required!" }),
    subjectId: z.coerce.number({ message: "Subject is required!" }),
    classId: z.coerce.number({ message: "Class is required!" }),
    teacherId: z.string({ message: "Teacher is required!" }),
});

export type LessonSchema = z.infer<typeof lessonSchema>;



export const examSchema = z.object({
    id: z.coerce.number().optional(),
    title: z.string().min(1, { message: "Title name is required!" }),
    startTime: z.coerce.date({ message: "Start time is required!" }),
    endTime: z.coerce.date({ message: "End time is required!" }),
    lessonId: z.coerce.number({ message: "Lesson is required!" }),
});

export type ExamSchema = z.infer<typeof examSchema>; 



export const assignmentSchema = z.object({
    id: z.coerce.number().optional(),
    title: z.string().min(1, { message: "Title name is required!" }),
    startDate: z.coerce.date({ message: "Start date is required!" }),
    dueDate: z.coerce.date({ message: "Due date is required!" }),
    lessonId: z.coerce.number({ message: "Lesson is required!" }),
});

export type AssignmentSchema = z.infer<typeof assignmentSchema>; 

export const resultSchema = z.object({
    id: z.coerce.number().optional(),
    score: z.coerce.number().min(0, { message: "Score must be at least 0" }).max(100, { message: "Score must be at most 100" }),
    studentId: z.string().min(1, { message: "Student is required!" }),
    examId: z.coerce.number().optional(),
    assignmentId: z.coerce.number().optional(),
});

export type ResultSchema = z.infer<typeof resultSchema>;
