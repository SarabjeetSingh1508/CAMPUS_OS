import Link from "next/link";
import { ouladSourceUrl } from "@/lib/oulad";

export default function OuladCourseNote() {
    return (
        <div className="my-3 rounded-md bg-lamaSkyLight p-3 text-sm text-gray-700">
            <p className="font-medium">Open University · BBB 2014J</p>
            <p className="mt-1">Published assignment marks and deadlines are shown as course records. The weekly timetable is for this preview.</p>
            <div className="mt-2 flex flex-wrap gap-4">
                <Link className="underline" href="/list/results">Results</Link>
                <Link className="underline" href="/list/assignments">Assignment deadlines</Link>
                <a className="underline" href={ouladSourceUrl}>Dataset and attribution</a>
            </div>
        </div>
    );
}
