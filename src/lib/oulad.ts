export const ouladClassName = "OULAD BBB · 2014J";
export const ouladSourceUrl = "https://doi.org/10.24432/C5KK69";

// The archive gives course-day offsets. The date anchors those offsets for the app's date fields.
const courseStart = Date.UTC(2014, 9, 1, 12);
const millisecondsPerDay = 24 * 60 * 60 * 1000;

export function ouladCourseDate(day: number) {
    return new Date(courseStart + day * millisecondsPerDay);
}

export function assignmentDateLabel(className: string, date: Date) {
    if (className === ouladClassName) {
        const day = Math.round((date.getTime() - courseStart) / millisecondsPerDay);
        return `Course day ${day}`;
    }
    return new Intl.DateTimeFormat("en-US").format(date);
}
