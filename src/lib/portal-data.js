// Static organisation details for the UPAAC Digital Portal.
export const ORG = {
  name: "UPAAC",
  longName: "Uttar Pradesh Amateur Astronomers Club",
  portalName: "UPAAC Digital Portal",
  tagline: "A unified single window to the UPAAC ecosystem",
  founded: 2007,
  email: "upastroclub@gmail.com",
  phone: "+91 80098 55777",
  contactPerson: "Sumit Kumar Shrivastava",
  address: "Vigyan Bhavan, 9, Nabiullah Rd, Surajkund park, Lucknow, Uttar Pradesh 226018",
  youtube: "https://www.youtube.com/@upaacandsfpc733",
  about:
    "Welcome to the Uttar Pradesh Amateur Astronomers Club! Founded in the year 2007, our club is dedicated to igniting a passion for astronomy among enthusiasts across Uttar Pradesh, India. We bring together individuals who share a common love for the cosmos and strive to explore the wonders of the universe. Whether you're an experienced astronomer or a curious beginner, our club offers a supportive and engaging platform to indulge in stargazing, celestial events, and astronomical discussions. Join us on this awe-inspiring journey as we unravel the mysteries of the night sky and delve deeper into the vastness of space. Together, let's discover the marvels that lie beyond the Earth!",
  aim: "The prime aim of this foundation is to expose the rural people and students to the mesmerizing world of astronomy, who are poor in resources without which they could not explore even the basic & advance knowledge of Astronomy and Astrophysics too.",
  whyChoose: [
    "Expert Astronomers",
    "Govt Funded Astro club",
    "24x7, 365 Days Availability",
    "Plethora of Telescopes and equipments",
    "Trusted by many",
    "Provides opportunity to meet like minded people",
  ],
  services: ["Astronomy", "Astrophysics", "Biodiversity", "Outreach Events", "Lectures", "Seminars", "Workshops"],
  objectives: [
    "Provide a unified single window to all stakeholders of the UPAAC ecosystem.",
    "Provide a dedicated digital platform for holding all relevant information related to Astronomical and Space Science in a unified manner.",
    "Maintain details of UPAAC members, including their experience, achievements, research and contributions towards Astronomy, since the inception of UPAAC.",
    "Maintain records of all activities of UPAAC, right since inception, in a digital format.",
    "Disseminate information about various activities of UPAAC related to Astronomical and Space Science to students, instructors, researchers and the public.",
    "Maintain records of lectures, educational videos and study material related to Astronomical and Space Science, making them available to concerned stakeholders in digital form.",
    "Publish various events, workshops and competitive programmes organised by UPAAC in the public domain.",
    "Publicise UPAAC activities and achievements at the national level and promote astronomy among various stakeholders of UPAAC.",
  ],
};

export const MEMBER_CATEGORIES = [
  "Founder",
  "Patron",
  "Life Member",
  "Annual Member",
  "Honorary Member",
  "Institutional Member",
  "Student Member",
];

// Membership types the public can request through the Subscribe form.
export const MEMBERSHIP_REQUEST_TYPES = [
  "Annual Member",
  "Life Member",
  "Student Member",
  "Institutional Member",
  "Patron",
];

export const ACTIVITY_TYPES = [
  { value: "event", label: "Event" },
  { value: "workshop", label: "Workshop" },
  { value: "competition", label: "Competition" },
  { value: "lecture", label: "Lecture" },
  { value: "observing_session", label: "Observing Session" },
  { value: "outreach", label: "Outreach" },
];

export const LIBRARY_CATEGORIES = [
  { value: "lecture", label: "Lecture" },
  { value: "video", label: "Educational Video" },
  { value: "study_material", label: "Study Material" },
  { value: "document", label: "Document" },
  { value: "photograph", label: "Photograph" },
  { value: "archive", label: "Historical Archive" },
];

export const NEWS_CATEGORIES = [
  { value: "news", label: "News" },
  { value: "notice", label: "Notice" },
  { value: "achievement", label: "Achievement" },
  { value: "press_release", label: "Press Release" },
];

export const STAKEHOLDER_TYPES = [
  { value: "student", label: "Student" },
  { value: "instructor", label: "Instructor / Teacher" },
  { value: "researcher", label: "Researcher" },
  { value: "amateur_astronomer", label: "Amateur Astronomer" },
  { value: "public", label: "General Public" },
  { value: "institution", label: "Institution" },
];

export const labelFor = (list, value) =>
  list.find((item) => item.value === value)?.label ?? value ?? "—";

export const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};