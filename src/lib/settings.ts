import type { AccountRole } from "@prisma/client";

export const ITEM_PER_PAGE = 10;

const allRoles = ["admin", "teacher", "student", "parent"] as const;
const staff = ["admin", "teacher"] as const;

export const routeAccessMap = {
    "/admin": ["admin"],
    "/student": ["student"],
    "/teacher": ["teacher"],
    "/parent": ["parent"],
    "/list/teachers": staff,
    "/list/students": staff,
    "/list/parents": staff,
    "/list/subjects": ["admin"],
    "/list/classes": staff,
    "/list/lessons": staff,
    "/list/exams": allRoles,
    "/list/assignments": allRoles,
    "/list/results": allRoles,
    "/list/events": allRoles,
    "/list/announcements": allRoles,
} as const satisfies Record<string, readonly AccountRole[]>;
