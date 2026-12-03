# 🎓 College Management System

A full-stack, role-based College Management System built with **Next.js 16**, **TypeScript**, **Prisma ORM**, **PostgreSQL**, and **database-backed authentication**.

---

## 🌟 Overview

College Management System is a modern, responsive web application designed to streamline educational administration. It provides tailored dashboards and management capabilities for **Admins**, **Teachers**, **Students**, and **Parents**.

---

## ✨ Features

- 🔐 **Role-Based Access Control (RBAC)**: Distinct dashboards and permissions for Admins, Teachers, Students, and Parents with accounts managed in PostgreSQL.
- 👥 **User Management**: Comprehensive CRUD operations for Students, Teachers, Parents, and Classes.
- 📚 **Academic Operations**: Manage Subjects, Lessons, Assignments, Exams, Results, and Attendance.
- 📅 **Schedule & Events**: Interactive calendars, event tracking, and announcement distribution.
- 📊 **Visual Analytics**: Interactive graphs and performance charts powered by Recharts.
- 🎨 **Modern UI**: Clean and intuitive interface designed with Tailwind CSS.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Authentication**: Username and password with PostgreSQL-backed sessions
- **Database & ORM**: [PostgreSQL](https://www.postgresql.org/) & [Prisma ORM](https://www.prisma.io/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Charts & Data**: [Recharts](https://recharts.org/) & [React Big Calendar](https://github.com/jquense/react-big-calendar)
- **Validation**: [Zod](https://zod.dev/) & [React Hook Form](https://react-hook-form.com/)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (22.12 or newer in the 22.x release line)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A running PostgreSQL database (e.g., Supabase, Neon, or local PostgreSQL)

---

### Run locally

From the project directory, set the PostgreSQL connection URL in `.env`:

```dotenv
DATABASE_URL="postgresql://user:password@127.0.0.1:5432/college_db?schema=public"
```

Then run:

```bash
npm ci
npm run db:setup
npm run auth:create-admin -- campus-admin
npm run dev -- --hostname 127.0.0.1
```

Choose an admin password when prompted and open [SmartCampus](http://127.0.0.1:3000/sign-in). Next.js serves both the UI and backend. For demo records, run `npm run db:seed` once on a fresh database, before creating accounts.

Public signup creates a student login. To connect it to academic records, sign in as an admin, create a student profile with that username, and leave the password field empty. To enable login for an existing student, teacher, or parent record, edit that record as an admin and set a password.

Profile photo uploads are optional. Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and create an unsigned preset named `collage` to enable them.

---

## Open University preview data

Run `npm run db:import:oulad` after the database setup to import a separate class for module BBB, presentation 2014J. The first run prints the local teacher, student, and parent credentials. Re-running refreshes the imported marks without creating duplicate records or changing existing passwords.

The import contains 24 anonymized learners, five tutor-marked assessments, and 120 original scores out of 100. It preserves the assignment deadlines as course days. The weekly timetable, teacher and guardian identities, and required profile placeholders are for preview. The source does not supply exam marks or classroom attendance for this cohort.

The fixture adapts the [Open University Learning Analytics dataset](https://doi.org/10.24432/C5KK69) by Jakub Kuzilek, Martin Hlosta, and Zdenek Zdrahal, distributed by the UCI Machine Learning Repository under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It uses the first 24 learners by source ID with non-banked scores for all five tutor-marked assessments. Learners are renumbered and only the existing profile gender field, scores, and assessment metadata are retained. The original archive checksum is recorded in the fixture.

---

## 📸 Screenshots

### 🔐 Login Page

![Login](assets/login.png)

---

### 👨‍💼 Admin Dashboard

![Admin Dashboard](assets/admin-dashboard.png)

---

### 👨‍🏫 Teacher Dashboard

![Teacher Dashboard](assets/teacher-dashboard.png)

---

### 👨‍🎓 Student Dashboard

![Student Dashboard](assets/student-dashboard.png)

---

### 👨‍👩‍👧‍👦 Parent Dashboard

![Parent Dashboard](assets/parent-dashboard.png)

---

## 📁 Directory Structure

```text
College-Management-System/
├── assets/               # Screenshots for project documentation
├── prisma/               # Database schema, migrations, and seed scripts
├── public/               # Static assets and icons
└── src/
    ├── app/              # Next.js App Router (pages and layouts)
    │   ├── (dashboard)/  # Role-specific dashboard routes & lists
    │   └── [[...sign-in]]# Authentication pages
    ├── components/       # Reusable UI components & forms
    └── lib/              # Database instance, actions, and utilities
```

---

## 📄 License

Based on [College Management System by Adithya20426](https://github.com/Adithya20426/College-Management-System).

This project is provided for educational purposes. No license has been specified.