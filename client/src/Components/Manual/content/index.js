import admin from "./admin.js";
import doctor from "./doctor.js";
import patient from "./patient.js";

export { basics, intro, questions } from "./general.js";

export const guides = [patient, doctor, admin];

// The part of the manual about the page someone is looking at
export const helpFor = (role, pathname) => {
  const guide = guides.find((one) => one.role === role);
  if (!guide) return "/manual";
  const chapter = guide.chapters.find(({ screens = [] }) =>
    screens.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  );
  return `/manual/${guide.slug}${chapter ? `#${chapter.id}` : ""}`;
};
