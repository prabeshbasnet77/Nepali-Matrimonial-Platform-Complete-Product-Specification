export interface ProvinceData {
  name: string;
  nameNe: string;
  districts: string[];
}

export const NEPAL_PROVINCES: ProvinceData[] = [
  {
    name: "Koshi",
    nameNe: "कोशी प्रदेश",
    districts: ["Bhojpur", "Dhankuta", "Ilam", "Jhapa", "Khotang", "Morang", "Okhaldhunga", "Panchthar", "Sankhuwasabha", "Solukhumbu", "Sunsari", "Taplejung", "Terhathum", "Udayapur"],
  },
  {
    name: "Madhesh",
    nameNe: "मधेश प्रदेश",
    districts: ["Bara", "Dhanusha", "Mahottari", "Parsa", "Rautahat", "Saptari", "Sarlahi", "Siraha"],
  },
  {
    name: "Bagmati",
    nameNe: "बागमती प्रदेश",
    districts: ["Bhaktapur", "Chitwan", "Dhading", "Dolakha", "Kathmandu", "Kavrepalanchok", "Lalitpur", "Makwanpur", "Nuwakot", "Ramechhap", "Rasuwa", "Sindhuli", "Sindhupalchok"],
  },
  {
    name: "Gandaki",
    nameNe: "गण्डकी प्रदेश",
    districts: ["Baglung", "Gorkha", "Kaski", "Lamjung", "Manang", "Mustang", "Myagdi", "Nawalpur", "Parbat", "Syangja", "Tanahun"],
  },
  {
    name: "Lumbini",
    nameNe: "लुम्बिनी प्रदेश",
    districts: ["Arghakhanchi", "Banke", "Bardiya", "Dang", "Eastern Rukum", "Gulmi", "Kapilvastu", "Palpa", "Parasi", "Pyuthan", "Rolpa", "Rupandehi"],
  },
  {
    name: "Karnali",
    nameNe: "कर्णाली प्रदेश",
    districts: ["Dailekh", "Dolpa", "Humla", "Jajarkot", "Jumla", "Kalikot", "Mugu", "Salyan", "Surkhet", "Western Rukum"],
  },
  {
    name: "Sudurpashchim",
    nameNe: "सुदूरपश्चिम प्रदेश",
    districts: ["Achham", "Baitadi", "Bajhang", "Bajura", "Dadeldhura", "Darchula", "Doti", "Kailali", "Kanchanpur"],
  },
];

export const RELIGIONS = [
  "Hindu",
  "Buddhist",
  "Kirat",
  "Christian",
  "Islam",
  "Jain",
  "Sikh",
  "Prefer not to say",
];

export const COMMUNITIES = [
  "Brahmin (Bahun)",
  "Chhetri",
  "Newar",
  "Gurung",
  "Magar",
  "Tamang",
  "Rai",
  "Limbu",
  "Thakuri",
  "Tharu",
  "Sherpa",
  "Madhesi",
  "Dalit",
  "Sanyasi / Giri",
  "Other",
];

export const MOTHER_TONGUES = [
  "Nepali",
  "Nepal Bhasa (Newari)",
  "Maithili",
  "Bhojpuri",
  "Tharu",
  "Tamang",
  "Gurung",
  "Magar",
  "Rai / Kiranti",
  "Limbu",
  "Sherpa",
  "Awadhi",
  "English",
  "Other",
];

export const EDUCATION_LEVELS = [
  "Bachelor's Degree",
  "Master's Degree",
  "Doctorate / PhD",
  "MD / MBBS / Medical",
  "BE / B.Tech / Engineering",
  "CA / ACCA / Finance",
  "MBA / Management",
  "Diploma / Associate",
  "High School (+2)",
];

export const PROFESSIONS = [
  "Software Engineer / IT",
  "Doctor / Medical Professional",
  "Civil Engineer / Architect",
  "Chartered Accountant / Banker",
  "Business Owner / Entrepreneur",
  "Government / Civil Service",
  "Lecturer / Professor / Teacher",
  "Lawyer / Legal Counsel",
  "NGO / INGO Specialist",
  "Hospitality / Tourism",
  "Aviation / Pilot",
  "Nurse / Healthcare",
  "Other Professional",
];

export const INCOME_RANGES_NPR = [
  "Prefer not to disclose",
  "Below NPR 6 Lakhs / yr",
  "NPR 6 - 12 Lakhs / yr",
  "NPR 12 - 20 Lakhs / yr",
  "NPR 20 - 35 Lakhs / yr",
  "NPR 35 - 60 Lakhs / yr",
  "Above NPR 60 Lakhs / yr",
];

export function formatHeightCm(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}" (${cm} cm)`;
}

export function calculateAge(dob: string | Date): number {
  const birth = typeof dob === "string" ? new Date(dob) : dob;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}
