// Edit this file first. Every project below is a placeholder: replace each with real work, or delete it.
// Put a screenshot in public/work/ and set image: "work/my-site.jpg" (about 1600 px wide) to hang it in the gallery.
// Another person's site is credited as inspiration and never listed here as your work.
export const owner = {
  name: "newwebai",
  line: "Websites built with AI, from Sousse.",
  intro: "Walk through the work. Scroll to move down the gallery.",
  aboutTitle: "Want to see yours on this wall?",
  about: "Send your business name and Instagram, and we will make you a free demo before you decide.",
  contactLabel: "Visit newwebai.app",
  contactHref: "https://newwebai.app",
  note: "Sample projects. Replace them in src/content.ts.",
};

export interface Project {
  title: string;
  kind: string;
  did: string;
  href?: string;
  image?: string;
  paper: string;
  ink: string;
}

export const projects: Project[] = [
  { title: "Bakery menu site", kind: "Sample project", did: "Menu, hours and a map, readable on a phone.", paper: "#e9462b", ink: "#fff3e4" },
  { title: "Gym booking site", kind: "Sample project", did: "Class times and a clear way to reserve a place.", paper: "#10213a", ink: "#b8f0d6" },
  { title: "Café landing page", kind: "Sample project", did: "One scrolling page with photos and a QR code link.", paper: "#f2c230", ink: "#10213a" },
  { title: "Clinic information site", kind: "Sample project", did: "Services and directions, with plain answers to common questions.", paper: "#f5f7f8", ink: "#1d5fbf" },
  { title: "Guesthouse 3D tour", kind: "Sample project", did: "A room you can look around before you book.", paper: "#2c6e5a", ink: "#f4efdc" },
];
