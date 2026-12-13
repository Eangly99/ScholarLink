import type { Coverage, EducationRecord, IdentityVerification, ServiceApplication, ServiceDefinition } from "./camdx";

// Public CamDX Hackathon v1.0, schema 0.2. Only the fields used by this demo.
// https://sbh-wiki.tsc.gov.kh/datasets/camdx-dataset-v1.0-json.zip
// SHA-256 ec7d5b998ff55223e9a2eabb03072d07f843b6e71068167f0f46aa14bcb67808
export const SNAPSHOT_DATE = "2026-12-02";

// PersonName labels for the simulated sign-in. No MOI lookup before consent.
export const accounts = [
  { id: "PERSON-0048", name: "Hor Menghong", nameKm: "ហោ ម៉េងហុង", hint: { en: "BacII grade B, enrolled", km: "បាក់ឌុបនិទ្ទេស B បានចុះឈ្មោះចូលរៀន" } },
  { id: "PERSON-0063", name: "Leanghor Simmouy", nameKm: "លាងហ៊ សុីមមួយ", hint: { en: "Enrolled, IDPoor household", km: "បានចុះឈ្មោះចូលរៀន គ្រួសារមានប័ណ្ណក្រីក្រ" } },
  { id: "PERSON-0080", name: "Davuth Sreymom", nameKm: "ពដាវុឌ្ឍ ស្រីមុំ", hint: { en: "Enrolled, Family Package", km: "បានចុះឈ្មោះចូលរៀន កញ្ចប់គ្រួសារ" } },
  { id: "PERSON-0049", name: "Te Eangly", nameKm: "តែ អៀងលី", hint: { en: "Did not pass BacII", km: "មិនបានជាប់បាក់ឌុប" } },
  { id: "PERSON-0137", name: "Heang Meysorng", nameKm: "ហ៊ាង មុីស័ង", hint: { en: "MOI verified, enrolled, IDPoor", km: "ក្រសួងមហាផ្ទៃបានផ្ទៀងផ្ទាត់ បានចុះឈ្មោះចូលរៀន មានប័ណ្ណក្រីក្រ" } },
];

export const services: ServiceDefinition[] = [
  ["0003", "Scholarship application"],
  ["0017", "Scholarship application"],
  ["0018", "Student scholarship review"],
  ["0019", "Scholarship eligibility assessment"],
].map(([id, service_name]) => ({
  id: `SERVICE-DEFINITION-${id}`, service_name, provider_id: "ORGANIZATION-0002",
  service_type: "SCHOLARSHIP", required_evidence: ["EducationRecord"],
}));

// The API removes the archive's DEMO- prefix. Preserve the record IDs for the evidence trail.
const records: Record<string, {
  household: string;
  institution: string;
  enrollments: string[];
  bacii?: [string, "PASS" | "FAIL"];
  support?: [idPoor: string, familyPackage: string | null, until: string];
  history: [id: string, service: string, status: ServiceApplication["status"], date: string, education?: string][];
}> = {
  "PERSON-0048": {
    household: "0011", institution: "0002", enrollments: ["0002"], bacii: ["0001", "PASS"],
    history: [["0003", "0003", "DRAFT", "2026-12-02"], ["0010", "0003", "REJECTED", "2026-12-02", "0002"]],
  },
  "PERSON-0049": {
    household: "0012", institution: "0002", enrollments: ["0004"], bacii: ["0003", "FAIL"],
    history: [["0017", "0003", "UNDER_REVIEW", "2026-12-02", "0003"]],
  },
  "PERSON-0063": {
    household: "0025", institution: "0041", enrollments: ["0007", "0035", "0064", "0094"], support: ["0039", "0044", "2027-04-21"],
    history: [["0081", "0019", "UNDER_REVIEW", "2026-11-30", "0064"], ["0111", "0018", "UNDER_REVIEW", "2026-11-30", "0094"]],
  },
  "PERSON-0080": {
    household: "0031", institution: "0047", enrollments: ["0012", "0041", "0071", "0103"], support: ["0058", "0061", "2027-04-19"],
    history: [["0088", "0018", "UNDER_REVIEW", "2026-11-30", "0071"], ["0120", "0018", "UNDER_REVIEW", "2026-11-30", "0103"]],
  },
  "PERSON-0137": {
    household: "0071", institution: "0051", enrollments: ["0033", "0063", "0093", "0125"], support: ["0141", null, "2027-05-01"],
    history: [["0110", "0019", "UNDER_REVIEW", "2026-11-30", "0093"], ["0142", "0018", "UNDER_REVIEW", "2026-11-30", "0125"]],
  },
};

export function snapshotEvidence(personId: string) {
  const account = accounts.find(a => a.id === personId);
  if (!account) throw new Error("No sandbox record for this account");
  const row = records[personId];
  const verified = personId === "PERSON-0137";
  const person = { id: personId, full_name: account.name, full_name_kh: account.nameKm,
    identity_status: verified ? "VERIFIED" as const : "UNVERIFIED" as const };
  const education: EducationRecord[] = row.enrollments.map((id, index) => {
    const year = row.bacii ? 2025 : 2023 + index;
    return {
      id: `EDUCATION-RECORD-${id}`, person_id: personId, record_type: "ENROLLMENT",
      institution_id: `ORGANIZATION-${id === "0103" ? "0051" : row.institution}`,
      academic_year: `${year}-${year + 1}`, result: "ENROLLED",
    };
  });
  if (row.bacii) education.push({
    ...education[0], id: `EDUCATION-RECORD-${row.bacii[0]}`, record_type: "BACII", result: row.bacii[1], grade: "B",
  });
  const coverages: Coverage[] = [];
  if (row.support) {
    const [idPoor, family, valid_until] = row.support;
    const common = { household_id: `HOUSEHOLD-${row.household}`, valid_until, status: "ELIGIBLE" as const };
    coverages.push({ ...common, id: `COVERAGE-${idPoor}`, programme_code: "IDPOOR", source_owner_id: "ORGANIZATION-0005" });
    if (family) coverages.push({ ...common, id: `COVERAGE-${family}`, programme_code: "FAMILY_PACKAGE", source_owner_id: "ORGANIZATION-0008" });
  }
  const verifications: IdentityVerification[] = verified ? [{
    id: "IDENTITY-VERIFICATION-0022", person_id: personId, check_type: "INFO_FACE_IDCARD", checked_at: "2026-03-16T12:59:00+07:00", score: 0.92,
  }] : [];
  return { person, education, coverages, verifications };
}

export function snapshotHistory(personId: string): ServiceApplication[] {
  if (!Object.hasOwn(records, personId)) return [];
  return records[personId].history.map(([id, service, status, submitted_at, education]) => ({
    id: `SERVICE-APPLICATION-${id}`, service_id: `SERVICE-DEFINITION-${service}`, applicant_id: personId,
    status, submitted_at, related_record_id: education && `EDUCATION-RECORD-${education}`,
  }));
}
