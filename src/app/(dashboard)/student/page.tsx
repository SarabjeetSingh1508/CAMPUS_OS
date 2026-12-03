import OuladCourseNote from "@/components/OuladCourseNote";
import { ouladClassName } from "@/lib/oulad";
import Announcements from "@/components/Announcements";
import BigCalenderContainer from "@/components/BigCalenderContainer";
import EventCalendar from "@/components/EventCalendar";
import prisma from "@/lib/prisma";
import { requirePageAccess } from "@/lib/auth";

const StudentPage = async () => {
  const { userId } = await requirePageAccess("/student");

  if (!userId) {
    return (
      <section className="m-4 rounded-md bg-white p-6">
        <h1 className="text-xl font-semibold">Welcome to SmartCampus</h1>
        <p className="mt-2 text-gray-600">
          Ask your college administrator to link your username to a student profile.
          Your schedule and results will appear once it is linked.
        </p>
      </section>
    );
  }

  const { class: studentClass } = await prisma.student.findUniqueOrThrow({
    where: { id: userId },
    select: { class: { select: { id: true, name: true } } },
  });

  return (
    <div className="p-4 flex gap-4 flex-col xl:flex-row">
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="h-full bg-white p-4 rounded-md">
          <h1 className="text-xl font-semibold">Schedule ({studentClass.name})</h1>
          {studentClass.name === ouladClassName && <OuladCourseNote />}
          <BigCalenderContainer type="classId" id={studentClass.id} />
        </div>
      </div>
      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-8">
        <EventCalendar />
        <Announcements />
      </div>
    </div>
  );
};

export default StudentPage;
