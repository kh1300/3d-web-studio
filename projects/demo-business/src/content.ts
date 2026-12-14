// Edit this file first: every word on the page comes from here.
// "Sable & Feu" is an invented sample brand. Keep only facts the real business can prove.
export const brand = {
  name: "Sable & Feu",
  nav: "Visit the workshop",
  contactHref: "mailto:hello@example.com",
  contactLabel: "hello@example.com",
  note: "Sample content. Replace it in src/content.ts.",
};

export type Tone = "cobalt" | "pine" | "saffron" | "sky";
export interface Chapter {
  id: string;
  tone: Tone;
  side: "left" | "right" | "center";
  kicker?: string;
  title: string;
  body: string;
  cta?: string;
}

export const chapters: Chapter[] = [
  { id: "hero", tone: "cobalt", side: "left", title: "Clay from the coast, fired by hand.", body: "Small batches of tableware, thrown one piece at a time in our workshop." },
  { id: "hands", tone: "pine", side: "right", title: "No two rims are the same.", body: "Every piece keeps the marks of the hands that shaped it. Scroll, and turn it over." },
  { id: "glaze", tone: "saffron", side: "left", title: "Painted before the second firing.", body: "The cobalt lines are brushed on bare clay, then sealed under a clear glaze." },
  { id: "set", tone: "sky", side: "left", title: "Made to live on one table.", body: "The vase, the bowl and the cup share one clay and one glaze, so they belong together." },
  { id: "visit", tone: "cobalt", side: "center", title: "Come and hold one.", body: "Tell us what your table needs and we will show you what is on the shelves.", cta: "Write to the workshop" },
];
