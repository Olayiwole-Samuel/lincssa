/**
 * Starter records, taken from content/RECORDS.md.
 * Used until the Supabase database is connected, and as the source for the first database import.
 * Nothing here is confirmed for publication yet: see the open questions in content/RECORDS.md.
 */
import type { Milestone, Person, Recognition, Session, Tenure } from "./types";

export const sessions: Session[] = [
  { label: "Current session", isCurrent: true },
  { label: "2023/2024", isCurrent: false },
  { label: "2022/2023", isCurrent: false },
];

export const people: Person[] = [
  // Current executive council. Bios are each officer's own words, lightly copy-edited.
  {
    slug: "oluwole-shalom",
    name: "Oluwole Shalom Oluwatosin",
    honorific: "Comr.",
    photo: "/photos/oluwole-shalom.jpg",
    bio: "I am a student leader, entrepreneur and advocate for purposeful representation. Passionate about leadership, students' welfare, communication and community development, I believe in turning ideas into action and creating real impact. Beyond leadership, I am the founder of Shalom Glamour Gallery, driven by creativity, ambition and purpose. I believe in serving with heart, leading with courage, and leaving every space better than I found it.",
  },
  {
    slug: "adegboyega-praise",
    name: "Adegboyega Praise Adebukola",
    honorific: "Comr.",
    alias: "Pipi",
    photo: "/photos/adegboyega-praise.jpg",
    bio: "I'm an eloquent communicator who is approachable, outspoken, creative and impactful. I'm big on students' engagement and confidence-building.",
  },
  {
    slug: "shittu-abdulrazaq-adekola",
    name: "Shittu Abdulrazaq Adekola",
    honorific: "Comr.",
    photo: "/photos/shittu-abdulrazaq.jpg",
    bio: "A communication enthusiast, student leader and advocate for collaboration. Passionate about communication, student development, and making a meaningful impact within LINCSSA.",
  },
  {
    slug: "akindele-abdul-quadri-gbolahan",
    name: "Akindele Abdul-Quadri Gbolahan",
    honorific: "Comr.",
    alias: "AQG",
    photo: "/photos/akindele-abdulquadri.jpg",
    bio: "I am a journalist with OlofoUNIOSUN, an educational consultant, and the pioneer Governor General of the Communication Department. I am a student leader, communication enthusiast and grassroots political participant, with a focus on students' rights and advocacy. I am driven by a passion for communication, leadership and the pursuit of students' interests, and I believe in accountability, representation, and using my voice to contribute to positive change.",
  },
  {
    slug: "bamidele-haliyah",
    name: "Bamidele Haliyat Oluwaseyifunmi",
    honorific: "Comr.",
    alias: "Asake",
    photo: "/photos/bamidele-haliyah.jpg",
    bio: "I'm an approachable and purpose-driven student with a keen interest in leadership, organisation, communication, and building systems that work. I'm deeply invested in service, growth, and making meaningful contributions wherever I find myself.",
  },
  {
    slug: "tijani-aishat-oluwatobiloba",
    name: "Tijani Oluwatobiloba Aishat",
    honorific: "Comr.",
    photo: "/photos/tijani-aishat.jpg",
    bio: "A jovial, caring and accommodating student with a strong interest in communication, social engagement and creative content. She helps manage her level's social media and enjoys creating engaging content that keeps students informed, connected and entertained. Approachable by nature, her love for bringing people together makes her a vibrant presence within the department.",
  },
  {
    slug: "adepoju-oluwakemi",
    name: "Adepoju Oluwakemi Mary",
    honorific: "Comr.",
    alias: "Adeola Crowns",
    photo: "/photos/adepoju-oluwakemi.jpg",
    bio: "I am friendly, caring, approachable, and always ready to make things happen. I'm passionate about people and creating positive experiences. I may come with good vibes, but I also come with responsibility, purpose and results.",
  },
  {
    slug: "ogundeji-isaac",
    name: "Ogundeji Isaac Ayodeji",
    honorific: "Comr.",
    photo: "/photos/ogundeji-isaac.jpg",
    bio: "I am an ambitious, creative and curious person. I'm fun and also a sports enthusiast.",
  },

  // Past leaders and stakeholders
  {
    slug: "albert-anuoluwapo",
    name: "Albert Anuoluwapo",
    honorific: "Comr.",
    bio: "Started the renovation of the department's resource room, adding new facilities including solar power, a television and a printer.",
  },
  {
    slug: "marvelous-adebayo",
    name: "Marvelous Adebayo",
    honorific: "Comr.",
    bio: "Served with great impact and brought e-voting to departmental elections, something not yet in place even at Students' Union level.",
  },
  {
    slug: "alake-olushola",
    name: "Alake Olushola",
    honorific: "Comr.",
    bio: "Enrolled students in educational programmes and, with the executive council, stood firmly for students' needs and rights.",
  },
  {
    slug: "didi",
    name: "Didi",
    honorific: "Comr.",
    bio: "Served as Director of Social at both faculty and department levels, and started the rebrand of the LINCSSA Bash, now the biggest dinner and recognition event in the college.",
  },
  {
    slug: "otegbade-toluwanimi",
    name: "Otegbade Toluwanimi",
    honorific: "Comr.",
    alias: "Teesticks",
    bio: "Departmental PRO under Comr. Albert, Faculty Vice President under Comr. Oriade, and President of COHACSA before Rt. Hon. Comr. Joseph Enoch Adeoluwa.",
  },
  {
    slug: "ayomide-ay-concept",
    name: "Ayomide",
    honorific: "Comr.",
    alias: "Ay Concept",
    bio: "Departmental PRO before handing over to Comr. Mubarak Ayobamidele Asupoto, and one of the most active stakeholders, always standing for the betterment of the department.",
  },
  {
    slug: "mubarak-ayobamidele-asupoto",
    name: "Mubarak Ayobamidele Asupoto",
    honorific: "Comr.",
  },
  {
    slug: "makanaki-ayomide",
    name: "Ayomide",
    honorific: "Comr.",
    alias: "Makanaki",
    bio: "Served as PRO II at faculty level and remains one of the department's most important stakeholders.",
  },
  {
    slug: "olanipekun-aliameen",
    name: "Olanipekun Aliameen",
    honorific: "Comr.",
    bio: "Pioneer Faculty PRO under Comr. Oriade, then Faculty President, and 6th Assistant General Secretary of the Students' Union. Keeps the betterment of the department at heart in every decision.",
  },
  {
    slug: "joseph-enoch-adeoluwa",
    name: "Joseph Enoch Adeoluwa",
    honorific: "Rt. Hon. Comr.",
    bio: "President of the College, elected with what was the largest vote on record until the most recent election. Led the “Prestigious” team with student welfare as the top priority.",
  },
  {
    slug: "timi",
    name: "Timi",
    honorific: "Comr.",
    bio: "A visionary leader who held no executive office but was always on the ground for the improvement of the department and its leaders.",
  },
];

const serving = (person: string, role: string): Tenure => ({
  person,
  role,
  level: "department",
  sessions: ["Current session"],
  // The President and Social Director describe themselves as "-Elect": not yet sworn in.
  status: "elect",
});

export const tenures: Tenure[] = [
  serving("oluwole-shalom", "President"),
  serving("adegboyega-praise", "Vice President"),
  serving("shittu-abdulrazaq-adekola", "General Secretary"),
  serving("bamidele-haliyah", "Assistant General Secretary"),
  serving("akindele-abdul-quadri-gbolahan", "Public Relations Officer"),
  serving("adepoju-oluwakemi", "Welfare Director"),
  serving("tijani-aishat-oluwatobiloba", "Social Director"),
  serving("ogundeji-isaac", "Sports Director"),

  { person: "albert-anuoluwapo", role: "President", level: "department", sessions: [], status: "former" },
  { person: "albert-anuoluwapo", role: "Public Relations Officer", level: "department", sessions: [], status: "former" },
  { person: "marvelous-adebayo", role: "President", level: "department", sessions: ["2023/2024"], status: "former" },
  { person: "alake-olushola", role: "President", level: "department", sessions: [], status: "former" },
  { person: "didi", role: "Director of Socials", level: "department", sessions: ["2022/2023", "2023/2024"], status: "former" },
  { person: "didi", role: "Director of Socials", level: "faculty", sessions: [], status: "former" },
  { person: "otegbade-toluwanimi", role: "Public Relations Officer", level: "department", sessions: [], status: "former" },
  { person: "otegbade-toluwanimi", role: "Vice President", level: "faculty", sessions: [], status: "former" },
  { person: "otegbade-toluwanimi", role: "President", level: "college", sessions: [], status: "former" },
  { person: "ayomide-ay-concept", role: "Public Relations Officer", level: "department", sessions: [], status: "former" },
  { person: "mubarak-ayobamidele-asupoto", role: "Public Relations Officer", level: "department", sessions: [], status: "former" },
  { person: "makanaki-ayomide", role: "Public Relations Officer II", level: "faculty", sessions: [], status: "former" },
  { person: "olanipekun-aliameen", role: "Public Relations Officer", level: "faculty", sessions: [], status: "former", note: "Pioneer holder of the office" },
  { person: "olanipekun-aliameen", role: "President", level: "faculty", sessions: [], status: "former" },
  { person: "olanipekun-aliameen", role: "6th Assistant General Secretary", level: "union", sessions: [], status: "former" },
  { person: "joseph-enoch-adeoluwa", role: "President", level: "college", sessions: [], status: "former" },
  { person: "timi", role: "Electoral Committee member", level: "college", sessions: ["2023/2024"], status: "former" },
];

export const recognitions: Recognition[] = [
  { person: "timi", citation: "Recognised for steadfast service to the department without holding executive office." },
];

export const milestones: Milestone[] = [
  {
    title: "E-voting comes to departmental elections",
    description: "Electronic voting was introduced for LINCSSA elections, something the Students' Union itself does not yet have.",
    session: "2023/2024",
    people: ["marvelous-adebayo"],
  },
  {
    title: "The LINCSSA Bash is rebranded",
    description: "The association's annual dinner was reimagined, growing into the biggest dinner and recognition event in the college.",
    people: ["didi"],
  },
  {
    title: "Resource room renovation begins",
    description: "The department's resource room was refitted with solar power, a television and a printer.",
    people: ["albert-anuoluwapo"],
  },
];
