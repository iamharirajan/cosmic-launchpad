import nebulaImg from "@/assets/images/deep-space-nebula.jpg";
import earthNightImg from "@/assets/images/earth-night-orbit.jpg";
import rhumiLaunch from "@/assets/media/rhumi-twin-launch.jpg.asset.json";
import rhumiLiftoffRailWebp from "@/assets/media/rhumi-twin-liftoff-rail.webp.asset.json";
import rhumiHardwareWebp from "@/assets/media/rhumi-twin-hardware.webp.asset.json";
import rhumiTeamWebp from "@/assets/media/rhumi-twin-team.webp.asset.json";
import earthLimb from "@/assets/media/earth-limb.jpg.asset.json";
import liftoffVideo from "@/assets/media/rhumi-twin-liftoff.mp4.asset.json";
import liftoffPoster from "@/assets/media/liftoff-poster.jpg.asset.json";
import interviewVideo from "@/assets/media/engineer-interview.mp4.asset.json";
import interviewPoster from "@/assets/media/interview-poster.jpg.asset.json";
import testBedVertical from "@/assets/media/test-bed-vertical.jpg.asset.json";
import testBedHorizontal from "@/assets/media/test-bed-horizontal.jpg.asset.json";
import testBedVerticalWebp from "@/assets/media/test-bed-vertical.webp.asset.json";
import testBedHorizontalWebp from "@/assets/media/test-bed-horizontal.webp.asset.json";
import testBedVerticalFire from "@/assets/media/test-bed-vertical-fire.mp4.asset.json";
import testBedVerticalPoster from "@/assets/media/test-bed-vertical-poster.jpg.asset.json";
import testBedHorizontalFire from "@/assets/media/test-bed-horizontal-fire.mp4.asset.json";
import testBedHorizontalPoster from "@/assets/media/test-bed-horizontal-poster.jpg.asset.json";
import cubesatPrototypes from "@/assets/media/cubesat-prototype-models.jpg.asset.json";
import cubesatPrototypesWebp from "@/assets/media/cubesat-prototype-models.webp.asset.json";
import solarCase from "@/assets/media/solar-case-cad-wide.jpg.asset.json";
import solarCaseWebp from "@/assets/media/solar-case-cad-wide.webp.asset.json";
import solarCaseMultiview from "@/assets/media/solar-case-multiview.jpg.asset.json";

/* ============================================================================
   CENTRALIZED SITE COPY (single language; structured for future localization)
   ============================================================================ */

export const siteCopy = {
  hero: {
    statusPrefix: "Mission status: active ·",
    tagline:
      "Aerospace & propulsion design engineer. I design rocket and missile hardware — from nozzles to airframes — and see it through to hot-fire.",
    primaryCta: "Explore missions",
    secondaryCta: "Watch Rhumi Twin liftoff",
    scrollCue: "Scroll to launch",
    finaleEyebrow: "Orbit achieved",
    finaleTitle: "Ready for the next mission",
    finaleCta: "Open a channel",
  },
  sections: {
    intro: {
      index: "01",
      eyebrow: "Mission briefing",
      title: "Intro",
      headline: "Designing flight hardware that has to survive the test stand.",
      body: "A short walkthrough of what I do: designing fins, nozzles, airframes and other critical components, and why design iteration and design for manufacturability matter before a part ever reaches the machine shop.",
      facts: [
        { label: "Designed and developed", value: "Rhumi Twin rocket, launched by Space Zone Aerospace, and vertical and horizontal test beds for engine testing." },
        { label: "Tools", value: "SolidWorks, CATIA V5, Fusion 360, Ultimaker Cura" },
      ],
    },
    projects: {
      index: "02",
      eyebrow: "Mission manifest",
      title: "Projects",
      viewAll: "View all missions",
      confidentialityTitle: "Confidentiality notice",
      confidentialityBody:
        "Due to confidentiality agreements, specific design data, drawings, and test details are not displayed. Project descriptions reflect scope only.",
      featuredEyebrow: "// MISSION-001 · Launch footage",
      featuredHeadline: "Rhumi twin rocket, off the pad.",
      featuredCta: "Mission details",
      showcaseEyebrow: "// Designed components & flight hardware",
      showcaseTitle: "Project showcase",
      showcaseHint: "Swipe or select a tab to inspect each project",
    },
    experience: { index: "03", eyebrow: "Flight log", title: "Experience", base: "Junior Design Engineer · Chengalpattu, Tamil Nadu", dates: "Dec 2025 – Present" },
    skills: { index: "04", eyebrow: "Systems & capabilities", title: "Skills" },
    education: { index: "05", eyebrow: "Training", title: "Education" },
    achievements: { index: "06", eyebrow: "Commendations", title: "Achievements" },
    channel: {
      index: "07",
      eyebrow: "Transmissions · YouTube",
      subEyebrow: "// YouTube channel · Space content creator",
      title: "Nebula Spacetime",
      body: "Videos and Shorts exploring space science, aerospace engineering, rocket technology, and the universe. From propulsion to planets — demystifying the cosmos one mission at a time.",
    },
    contact: { index: "08", eyebrow: "Open channel", title: "Contact" },
  },
} as const;

export const profile = {
  name: "Harirajan M",
  role: "Junior Design Engineer — Rocket & Missile Systems",
  company: "Space Zone Aerospace",
  location: "Madurai, Tamil Nadu, India",
  email: "iamharirajan2002@gmail.com",
  linkedin: "https://www.linkedin.com/in/harirajan-m-7170b6265",
  github: "https://iamharirajan.github.io",
  youtube: "https://www.youtube.com/@nebulaspacetime",
  instagram: "https://www.instagram.com/nebulaspacetime",
  summary:
    "Junior Design Engineer at Space Zone Aerospace, designing rocket and missile hardware from concept to hot-fire. Designed and developed both the Rhumi Twin rocket, successfully launched by the company, and the vertical and horizontal test beds.",
  cycle: "Hands-on across the full cycle: SolidWorks design, fabrication, assembly, and live static fire testing.",
};

export const media = {
  rhumiLaunch: rhumiLiftoffRailWebp.url,
  rhumiLaunchLegacy: rhumiLaunch.url,
  rhumiHardware: rhumiHardwareWebp.url,
  rhumiTeam: rhumiTeamWebp.url,
  earthLimb: earthLimb.url,
  liftoffVideo: liftoffVideo.url,
  liftoffPoster: liftoffPoster.url,
  interviewVideo: interviewVideo.url,
  interviewPoster: interviewPoster.url,
  testBedVertical: testBedVerticalWebp.url,
  testBedHorizontal: testBedHorizontalWebp.url,
  testBedVerticalJpg: testBedVertical.url,
  testBedHorizontalJpg: testBedHorizontal.url,
  testBedVerticalVideo: testBedVerticalFire.url,
  testBedVerticalPoster: testBedVerticalPoster.url,
  testBedHorizontalVideo: testBedHorizontalFire.url,
  testBedHorizontalPoster: testBedHorizontalPoster.url,
  cubesatPrototypes: cubesatPrototypesWebp.url,
  cubesatPrototypesJpg: cubesatPrototypes.url,
  solarCase: solarCaseWebp.url,
  solarCaseJpg: solarCase.url,
  solarCaseMultiview: solarCaseMultiview.url,
  nebula: nebulaImg,
  earthNight: earthNightImg,
};

/* ============================================================================
   PROJECT SHOWCASE (WebP, explicit dimensions, single featured viewer)
   ============================================================================ */

export type ShowcaseItem = {
  id: string;
  tabLabel: string;
  missionCode: string;
  category: string;
  title: string;
  caption: string;
  src: string;
  width: number;
  height: number;
  fit: "cover" | "contain";
  tags: string[];
};

export const showcaseItems: ShowcaseItem[] = [
  {
    id: "test-bed-vertical",
    tabLabel: "Rocket Test Bed",
    missionCode: "MISSION-002",
    category: "Structures · Test Systems",
    title: "Vertical Rocket Engine Test Bed",
    caption: "Vertical test bed designed and assembled for rocket engine static hot-fire testing at Space Zone Aerospace.",
    src: testBedVerticalWebp.url,
    width: 1600,
    height: 720,
    fit: "cover",
    tags: ["Structures", "Static Fire", "SolidWorks"],
  },
  {
    id: "test-bed-horizontal",
    tabLabel: "Horizontal Stand",
    missionCode: "MISSION-002",
    category: "Structures · Test Systems",
    title: "Horizontal Rocket Engine Test Bed",
    caption: "Horizontal thrust stand rigged with feed lines and instrumentation for live engine hot-fire runs.",
    src: testBedHorizontalWebp.url,
    width: 1600,
    height: 720,
    fit: "cover",
    tags: ["Thrust Stand", "Instrumentation", "SolidWorks"],
  },
  {
    id: "satellite-cubesat",
    tabLabel: "Satellite",
    missionCode: "MISSION-003",
    category: "Satellite Prototyping",
    title: "CubeSat & NanoSat Prototype Models",
    caption: "3D-printed structural frames used to validate fit and assembly before machined production.",
    src: cubesatPrototypesWebp.url,
    width: 580,
    height: 459,
    fit: "contain",
    tags: ["CubeSat", "Ultimaker Cura", "PrusaSlicer"],
  },
  {
    id: "mobile-case-solar",
    tabLabel: "Mobile Case",
    missionCode: "MISSION-004",
    category: "Surface Modeling",
    title: "Solar-Powered Mobile Case",
    caption: "Solar-powered phone case modeled in CATIA V5 Generative Shape Design for the Naan Mudhalvan Program.",
    src: solarCaseWebp.url,
    width: 532,
    height: 260,
    fit: "contain",
    tags: ["CATIA V5", "Surface Modeling", "Naan Mudhalvan"],
  },
  {
    id: "rhumi-liftoff",
    tabLabel: "Rhumi Liftoff",
    missionCode: "MISSION-001",
    category: "Launch Vehicle",
    title: "Rhumi Twin Rocket — Liftoff",
    caption: "Rhumi Twin clearing the launch rail during Space Zone Aerospace's successful flight.",
    src: rhumiLiftoffRailWebp.url,
    width: 2000,
    height: 1333,
    fit: "cover",
    tags: ["Launched", "SolidWorks", "Space Zone Aerospace"],
  },
  {
    id: "rhumi-hardware",
    tabLabel: "Flight Hardware",
    missionCode: "MISSION-001",
    category: "Launch Vehicle",
    title: "Rhumi Twin — Flight Vehicle Assembly",
    caption: "Completed Rhumi Twin airframe and fin assembly staged on its support rig prior to launch.",
    src: rhumiHardwareWebp.url,
    width: 2000,
    height: 1333,
    fit: "cover",
    tags: ["Airframe", "Assembly", "Flight Hardware"],
  },
  {
    id: "rhumi-team",
    tabLabel: "Launch Ops",
    missionCode: "MISSION-001",
    category: "Launch Operations",
    title: "Rhumi Twin — Pad Integration Team",
    caption: "Space Zone Aerospace launch team staging the Rhumi Twin vehicle at the coastal launch site.",
    src: rhumiTeamWebp.url,
    width: 2000,
    height: 1333,
    fit: "cover",
    tags: ["Pad Ops", "Integration", "Space Zone India"],
  },
];

export type MissionVideo = {
  src: string;
  poster: string;
  title: string;
  caption: string;
};

export type Mission = {
  code: string;
  category: string;
  title: string;
  summary: string;
  details: string[];
  tags: string[];
  /** Real photo only — leave empty rather than use an illustration. */
  image?: string;
  /** Extra real photos, shown as an inset on the mission page. */
  images?: string[];
  /** Show the photo at its true size on the mission page instead of stretching it. */
  imageContain?: boolean;
  /** Real footage only. */
  videos?: MissionVideo[];
  status: string;
};

export const missions: Mission[] = [
  {
    code: "MISSION-001",
    category: "Launch Vehicle",
    title: "Rhumi Twin Rocket",
    summary: "Designed and developed the Rhumi Twin rocket at Space Zone Aerospace — successfully launched by the company.",
    details: [
      "Launch footage of the Rhumi Twin rocket, the vehicle I designed and developed at Space Zone Aerospace and which the company launched successfully.",
    ],
    tags: ["Launched", "SolidWorks", "Space Zone Aerospace"],
    image: rhumiLiftoffRailWebp.url,
    images: [rhumiLiftoffRailWebp.url, rhumiHardwareWebp.url],
    status: "Launched",
  },
  {
    code: "MISSION-002",
    category: "Structures",
    title: "Vertical & Horizontal Test Beds",
    summary:
      "Designed and developed both the vertical and horizontal test bed structures for rocket engine testing, and supported live static fire operations.",
    details: ["Vertical and horizontal test beds for engine testing", "Supported live static fire operations"],
    tags: ["Structures", "Test Systems", "SolidWorks"],
    image: testBedVerticalWebp.url,
    images: [testBedVerticalWebp.url, testBedHorizontalWebp.url],
    videos: [
      {
        src: media.testBedVerticalVideo,
        poster: media.testBedVerticalPoster,
        title: "Vertical test bed — hot fire",
        caption: "Engine fired vertically on the stand built and assembled at Space Zone Aerospace.",
      },
      {
        src: media.testBedHorizontalVideo,
        poster: media.testBedHorizontalPoster,
        title: "Horizontal test bed — hot fire",
        caption: "Engine fired horizontally on the thrust stand, with instrumentation and feed lines rigged for the run.",
      },
    ],
    status: "Operational",
  },
  {
    code: "MISSION-003",
    category: "Satellite",
    title: "CubeSat & NanoSat Prototype Models",
    summary:
      "3D printed structural frames to validate fit and assembly, cutting iteration time before machined production.",
    details: ["3D printed structural frames", "Fit and assembly validated before machined production"],
    tags: ["Ultimaker Cura", "PrusaSlicer"],
    image: cubesatPrototypesWebp.url,
    imageContain: true,
    status: "Complete",
  },
  {
    code: "MISSION-004",
    category: "Innovation",
    title: "Solar-Powered Mobile Case",
    summary:
      "Designed a solar-powered mobile case using CATIA V5 Generative Shape Design (surface modeling) as part of the Naan Mudhalvan Program.",
    details: ["CATIA V5 Generative Shape Design (surface modeling)", "Part of the Naan Mudhalvan Program"],
    tags: ["CATIA V5", "Surface Modeling", "Naan Mudhalvan"],
    image: solarCaseWebp.url,
    images: [solarCaseMultiview.url],
    imageContain: true,
    status: "Complete",
  },
];

export const experience = [
  "Design nozzles, injectors, pyrotechnic valves, fins, airframe sections, fuel grains, and other flight-critical rocket components in SolidWorks, delivering production-ready drawings with tolerances and material callouts.",
  "Produce mechanical drawings to aerospace standards and run DFM assessments before manufacturing release.",
  "Support live static fire operations and engine assembly/disassembly, building first-hand understanding of fit, function, and failure modes.",
  "Fabricate fuel grains and 3D print prototype components and CubeSat/NanoSat models to validate fit before machining.",
  "Own procurement workflow — specifications, BOMs, and vendor coordination for materials and parts.",
];

export const skills = [
  { group: "CAD Software", items: ["SolidWorks", "CATIA V5", "Fusion 360", "GrabCAD", "Parts & Assemblies"] },
  { group: "Flight Hardware Design", items: ["Nozzles", "Injectors", "Pyro Valves", "Fins", "Airframes", "Fuel Grains"] },
  {
    group: "Manufacturing & Prototyping",
    items: ["Ultimaker Cura", "PrusaSlicer", "Fuel Grain Fabrication", "Engine Assembly/Disassembly", "DFM"],
  },
  { group: "Other", items: ["Procurement & Vendor Coordination", "BOMs", "Mechanical Drawings"] },
];

export const education = [
  { title: "B.E. Mechanical Engineering", place: "Anna University Regional Campus, Madurai", years: "2021 – 2024", score: "CGPA 7.75" },
  { title: "Diploma — Mechanical Engineering", place: "Latha Mathavan Polytechnic College", years: "2018 – 2021", score: "92%" },
  { title: "SSLC", place: "EBG Matriculation Hr. Secondary School", years: "2018", score: "80%" },
];

export const certifications = [
  { title: "Rhumi Twin Rocket", note: "Designed and developed by me — successfully launched by Space Zone Aerospace" },
  { title: "Vertical & Horizontal Test Beds", note: "Designed and developed for rocket engine testing" },
  { title: "IELTS — B2 Level", note: "Upper Intermediate, April 2024" },
  { title: "NCC C Certificate", note: "National Cadet Corps — leadership & national service" },
];

export const gallery = [
  { src: rhumiLiftoffRailWebp.url, caption: "Rhumi twin rocket, off the rail", credit: "Space Zone Aerospace" },
  { src: rhumiHardwareWebp.url, caption: "Rhumi twin — flight vehicle assembly", credit: "Space Zone Aerospace" },
  { src: rhumiTeamWebp.url, caption: "Rhumi twin — coastal launch team", credit: "Space Zone Aerospace" },
  { src: liftoffPoster.url, caption: "Rhumi twin liftoff — launch footage", credit: "Space Zone Aerospace" },
  { src: testBedVerticalWebp.url, caption: "Vertical test bed — hot fire", credit: "Space Zone Aerospace" },
  { src: testBedHorizontalWebp.url, caption: "Horizontal test bed — hot fire", credit: "Space Zone Aerospace" },
  { src: cubesatPrototypesWebp.url, caption: "CubeSat & NanoSat prototype models", credit: "Fit & assembly check" },
  { src: solarCaseWebp.url, caption: "Solar-powered mobile case — CATIA V5 model", credit: "Naan Mudhalvan Program" },
  { src: interviewPoster.url, caption: "Mission briefing from the design office", credit: "Space Zone Aerospace" },
];
