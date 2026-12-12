import { existsSync } from "node:fs";
import { join } from "node:path";
import type { CheckKey } from "./eligibility";
import type { DocumentKey } from "./documents";
import type { Point } from "./discovery";

export type L = { en: string; km: string };
// Approximate campus centres. These are separate from the organisation that reviews the award.
const phnomPenh = { en: "Phnom Penh", km: "ភ្នំពេញ" };
export const CAMPUSES = {
  RUPP: { en: "Royal University of Phnom Penh", km: "សាកលវិទ្យាល័យភូមិន្ទភ្នំពេញ", city: phnomPenh, point: [11.569, 104.8914] },
  ITC: { en: "Institute of Technology of Cambodia", km: "វិទ្យាស្ថានបច្ចេកវិទ្យាកម្ពុជា", city: phnomPenh, point: [11.5706, 104.8981] },
  NUBB: { en: "National University of Battambang", km: "សាកលវិទ្យាល័យជាតិបាត់ដំបង", city: { en: "Battambang", km: "បាត់ដំបង" }, point: [13.0863, 103.2197] },
  AUPP: { en: "American University of Phnom Penh", km: "សាកលវិទ្យាល័យអាមេរិកាំងភ្នំពេញ", city: phnomPenh, point: [11.616, 104.9009] },
  PIU: { en: "Paragon International University", km: "សាកលវិទ្យាល័យអន្តរជាតិផារ៉ាហ្គន", city: phnomPenh, point: [11.5824, 104.898] },
  SRU: { en: "Svay Rieng University", km: "សាកលវិទ្យាល័យស្វាយរៀង", city: { en: "Svay Rieng", km: "ស្វាយរៀង" }, point: [11.1000, 105.7672] },
} satisfies Record<string, L & { city: L; point: Point }>;

export type Programme = {
  id: string;
  providerId: string;
  campus: keyof typeof CAMPUSES;
  documents: DocumentKey[];
  kind: "PUBLIC" | "PRIVATE";
  /** CAMDX: a SCHOLARSHIP service definition that exists in the sandbox. LISTED: published on ScholarLink by the institution. */
  source: "CAMDX" | "LISTED";
  image: string;
  title: L;
  award: L;
  closes: string;
  requires: CheckKey[];
  /** Lowest BacII grade accepted (A best); unset means any pass. */
  minGrade?: string;
  /** Who it is for, in one plain sentence. */
  who: L;
};

export type Provider = L & {
  type: "MINISTRY" | "UNIVERSITY" | "INSTITUTE";
  /** Letters on the authored crest. Not the institution's real emblem. */
  mono: string;
  /** Crest and banner colour; kept in the cool family so it sits beside Lagoon. */
  hue: string;
};

/** A logo dropped at public/logos/<id>.(svg|png|webp|jpg) replaces the monogram crest; checked per render so no restart is needed. */
export const logoFor = (id: string) =>
  ["svg", "png", "webp", "jpg"].map((ext) => `/logos/${id}.${ext}`).find((f) => existsSync(join(process.cwd(), "public", f)));

// Local demo reviewers use distinct IDs, never the sandbox IDs of unrelated organisations.
export const PROVIDERS: Record<string, Provider> = {
  "ORGANIZATION-0002": { en: "Ministry of Education, Youth and Sport", km: "ក្រសួងអប់រំ យុវជន និងកីឡា", type: "MINISTRY", mono: "MoE", hue: "#0b6e82" },
  RUPP: { ...CAMPUSES.RUPP, type: "UNIVERSITY", mono: "RUPP", hue: "#923840" },
  ITC: { ...CAMPUSES.ITC, type: "INSTITUTE", mono: "ITC", hue: "#235985" },
  NUBB: { ...CAMPUSES.NUBB, type: "UNIVERSITY", mono: "NUBB", hue: "#21574b" },
  AUPP: { ...CAMPUSES.AUPP, type: "UNIVERSITY", mono: "AUPP", hue: "#343868" },
  PIU: { ...CAMPUSES.PIU, type: "UNIVERSITY", mono: "PIU", hue: "#594581" },
  SRU: { ...CAMPUSES.SRU, type: "UNIVERSITY", mono: "SRU", hue: "#234e68" },
  "ORGANIZATION-0051": { en: "Sen Sok University", km: "សាកលវិទ្យាល័យសែនសុខ", type: "UNIVERSITY", mono: "SSU", hue: "#36438f" },
  "ORGANIZATION-0049": { en: "Mean Chey Institute of Technology", km: "វិទ្យាស្ថានបច្ចេកវិទ្យាមានជ័យ", type: "INSTITUTE", mono: "MCT", hue: "#5a3e86" },
};

// Titles, awards and dates are demo details; the sandbox only carries the service ids.
export const PROGRAMMES: Programme[] = [
  {
    id: "SERVICE-DEFINITION-0003", providerId: "ORGANIZATION-0002", kind: "PUBLIC", source: "CAMDX",
    campus: "RUPP", documents: [],
    image: "/campus.webp",
    title: { en: "Public University Merit Scholarship", km: "អាហារូបករណ៍ឧត្តមភាព សាកលវិទ្យាល័យរដ្ឋ" },
    award: { en: "Full tuition for 4 years", km: "រួចថ្លៃសិក្សាពេញ រយៈពេល ៤ឆ្នាំ" },
    who: { en: "For top BacII results: grade C or better, already enrolled at a public university.", km: "សម្រាប់លទ្ធផលបាក់ឌុបល្អ៖ និទ្ទេស C ឡើងទៅ និងបានចុះឈ្មោះចូលរៀននៅសាកលវិទ្យាល័យរដ្ឋ។" },
    closes: "2027-01-31", requires: ["identity", "bacii", "enrollment"], minGrade: "C",
  },
  {
    id: "ITC-ENGINEERING", providerId: "ITC", campus: "ITC", kind: "PUBLIC", source: "LISTED",
    image: "/engineering.webp", documents: ["recommendation"],
    title: { en: "Engineering Scholars", km: "អាហារូបករណ៍វិស្វកម្ម" },
    award: { en: "Full tuition for 5 years", km: "រួចថ្លៃសិក្សា ៥ ឆ្នាំ" },
    who: { en: "For aspiring engineers with a BacII grade of C or better.", km: "សម្រាប់អ្នកចង់សិក្សាវិស្វកម្មដែលបាននិទ្ទេស C ឡើងទៅ។" },
    closes: "2027-02-15", requires: ["identity", "bacii"], minGrade: "C",
  },
  {
    id: "AUPP-BUSINESS", providerId: "AUPP", campus: "AUPP", kind: "PRIVATE", source: "LISTED",
    image: "/business.webp", documents: ["recommendation", "essay"],
    title: { en: "Business Leadership Scholarship", km: "អាហារូបករណ៍ភាពជាអ្នកដឹកនាំអាជីវកម្ម" },
    award: { en: "75% off tuition for 4 years", km: "បញ្ចុះថ្លៃសិក្សា ៧៥% រយៈពេល ៤ ឆ្នាំ" },
    who: { en: "For BacII graduates interested in business and community leadership.", km: "សម្រាប់អ្នកជាប់បាក់ឌុបដែលចាប់អារម្មណ៍លើអាជីវកម្ម និងការដឹកនាំសហគមន៍។" },
    closes: "2027-02-10", requires: ["identity", "bacii"],
  },
  {
    id: "SERVICE-DEFINITION-0017", providerId: "ORGANIZATION-0002", kind: "PUBLIC", source: "CAMDX",
    campus: "NUBB", documents: [],
    image: "/library.webp",
    title: { en: "Scholarship for Students from Poor Households", km: "អាហារូបករណ៍សម្រាប់សិស្សមកពីគ្រួសារក្រីក្រ" },
    award: { en: "Full tuition and a monthly stipend", km: "រួចថ្លៃសិក្សា និងប្រាក់ឧបត្ថម្ភប្រចាំខែ" },
    who: { en: "For students from an IDPoor or Family Package household who are enrolled this year. Any BacII grade.", km: "សម្រាប់សិស្សមកពីគ្រួសារមានប័ណ្ណក្រីក្រ ឬកញ្ចប់គ្រួសារ ដែលបានចុះឈ្មោះចូលរៀនឆ្នាំនេះ។ និទ្ទេសបាក់ឌុបណាក៏បាន។" },
    closes: "2027-02-28", requires: ["identity", "enrollment", "need"],
  },
  {
    id: "PIU-DIGITAL", providerId: "PIU", campus: "PIU", kind: "PRIVATE", source: "LISTED",
    image: "/computing.webp", documents: ["portfolio"],
    title: { en: "Computer Science & Digital Innovation", km: "វិទ្យាសាស្ត្រកុំព្យូទ័រ និងនវានុវត្តន៍ឌីជីថល" },
    award: { en: "50% off tuition", km: "បញ្ចុះថ្លៃសិក្សា ៥០%" },
    who: { en: "For BacII graduates with a software or design project to share.", km: "សម្រាប់អ្នកជាប់បាក់ឌុបដែលមានគម្រោងកម្មវិធី ឬរចនាដើម្បីបង្ហាញ។" },
    closes: "2027-03-15", requires: ["identity", "bacii"],
  },
  {
    id: "SRU-SKILLS", providerId: "SRU", campus: "SRU", kind: "PUBLIC", source: "LISTED",
    image: "/students.webp", documents: [],
    title: { en: "Technical Skills Scholarship", km: "អាហារូបករណ៍ជំនាញបច្ចេកទេស" },
    award: { en: "Full tuition for a 2-year diploma", km: "រួចថ្លៃសិក្សាថ្នាក់បរិញ្ញាបត្ររង ២ ឆ្នាំ" },
    who: { en: "For students enrolled in school or an institute. No BacII grade required.", km: "សម្រាប់សិស្សដែលបានចុះឈ្មោះចូលរៀននៅសាលា ឬវិទ្យាស្ថាន។ មិនតម្រូវឱ្យមាននិទ្ទេសបាក់ឌុបទេ។" },
    closes: "2027-03-31", requires: ["identity", "enrollment"],
  },
  {
    id: "RUPP-EDUCATION", providerId: "RUPP", campus: "RUPP", kind: "PUBLIC", source: "LISTED",
    image: "/seminar.webp", documents: ["essay"],
    title: { en: "Future Teachers Scholarship", km: "អាហារូបករណ៍គ្រូបង្រៀនអនាគត" },
    award: { en: "Full tuition and a book allowance", km: "រួចថ្លៃសិក្សា និងប្រាក់ឧបត្ថម្ភសៀវភៅ" },
    who: { en: "For BacII graduates who want to teach in Cambodian schools.", km: "សម្រាប់អ្នកជាប់បាក់ឌុបដែលចង់បង្រៀននៅសាលាក្នុងប្រទេសកម្ពុជា។" },
    closes: "2027-03-20", requires: ["identity", "bacii"],
  },
  {
    id: "NUBB-AGRICULTURE", providerId: "NUBB", campus: "NUBB", kind: "PUBLIC", source: "LISTED",
    image: "/agriculture.webp", documents: ["recommendation"],
    title: { en: "Sustainable Agriculture Scholarship", km: "អាហារូបករណ៍កសិកម្មប្រកបដោយចីរភាព" },
    award: { en: "Tuition and fieldwork expenses", km: "ថ្លៃសិក្សា និងចំណាយលើការចុះកម្មសិក្សា" },
    who: { en: "For enrolled students from an IDPoor or Family Package household.", km: "សម្រាប់សិស្សដែលចុះឈ្មោះចូលរៀន និងមកពីគ្រួសារមានប័ណ្ណក្រីក្រ ឬកញ្ចប់គ្រួសារ។" },
    closes: "2027-04-15", requires: ["identity", "enrollment", "need"],
  },
];

// Keep the original names and reviewer access for applications already in SQLite.
const archived: (Omit<Programme, "campus" | "documents"> & { campus?: never })[] = [
  {
    id: "LISTED-SSU-BRIGHT", providerId: "ORGANIZATION-0051", kind: "PRIVATE", source: "LISTED",
    image: "/students.webp",
    title: { en: "Bright Future Scholarship", km: "អាហារូបករណ៍អនាគតភ្លឺស្វាង" },
    award: { en: "50% off tuition", km: "បញ្ចុះថ្លៃសិក្សា ៥០%" },
    who: { en: "For new students who passed BacII and come from a household with family support. You enrol after you are accepted.", km: "សម្រាប់សិស្សថ្មីដែលជាប់បាក់ឌុប និងមកពីគ្រួសារទទួលជំនួយ។ អ្នកចុះឈ្មោះចូលរៀនក្រោយពេលទទួលយក។" },
    closes: "2027-03-15", requires: ["identity", "bacii", "need"],
  },
  {
    id: "LISTED-MCIT-SKILLS", providerId: "ORGANIZATION-0049", kind: "PRIVATE", source: "LISTED",
    image: "/seminar.webp",
    title: { en: "Technical Skills Scholarship", km: "អាហារូបករណ៍ជំនាញបច្ចេកទេស" },
    award: { en: "Full tuition, 2-year diploma", km: "រួចថ្លៃសិក្សាពេញ សញ្ញាបត្រ ២ឆ្នាំ" },
    who: { en: "For hands-on learners: no BacII needed, just be enrolled in a school or institute this year.", km: "សម្រាប់អ្នកចូលចិត្តការអនុវត្ត៖ មិនត្រូវការបាក់ឌុប គ្រាន់តែបានចុះឈ្មោះចូលរៀននៅសាលា ឬវិទ្យាស្ថានណាមួយឆ្នាំនេះ។" },
    closes: "2027-03-31", requires: ["identity", "enrollment"],
  },
];

export const getProgramme = (id: string) => PROGRAMMES.find((p) => p.id === id) ?? archived.find((p) => p.id === id);

export { accounts as DEMO_STUDENTS } from "./sandbox";
