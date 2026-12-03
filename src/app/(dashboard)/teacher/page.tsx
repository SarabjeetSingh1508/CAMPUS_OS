import prisma from "@/lib/prisma";
import OuladCourseNote from "@/components/OuladCourseNote";
import { ouladClassName } from "@/lib/oulad";

import Announcements from "@/components/Announcements"
import BigCalenderContainer from "@/components/BigCalenderContainer"
import { requirePageAccess } from "@/lib/auth";


const TeacherPage = async () => {

  const { userId } = await requirePageAccess("/teacher");
  const publishedCourse = await prisma.lesson.findFirst({
    where: { teacherId: userId!, class: { name: ouladClassName } },
    select: { id: true },
  });
  return (
    <div className='flex-1 p-4 flex gap-4 flex-col xl:flex-row'>
      {/* Left */}
      <div className="w-full xl:w-2/3">
        <div className="h-full bg-white p-4 rounded-md">
          <h1 className="text-xl font-semibold">Schedule</h1>
          {publishedCourse && <OuladCourseNote />}
          <BigCalenderContainer type="teacherId" id={userId!} />
        </div>
      </div>
      {/* Right */}
      <div className="w-full xl:w-1/3 flex flex-col gap-8">
        <Announcements />
      </div>
    </div>
  )
}

export default TeacherPage