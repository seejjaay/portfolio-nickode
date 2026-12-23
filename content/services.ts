/* What I offer (DESIGN.md 7.3.1). Order is the order the full-screen cards rise.
   `project` is the slug whose demo video the card shows; `tint` picks the card's
   color token, taken from that video. */
export type Service = {
  id: string;
  index: number;
  title: string;
  summary: string;
  tags: string[];
  project: string;
  tint: "amber" | "green" | "violet" | "pink";
};

export const services: Service[] = [
  {
    id: "web-development",
    index: 1,
    title: "Web Development",
    summary:
      "Modern, responsive websites built to fit your needs, from landing pages and portfolios to full-stack web applications and business platforms.",
    tags: ["Frontend", "Backend", "Full-Stack", "Responsive Design"],
    project: "casa-ambar",
    tint: "amber",
  },
  {
    id: "software-development",
    index: 2,
    title: "Software & System Development",
    summary:
      "Applications and web-based systems built around real problems, from event management platforms to custom business tools, with UiPath automation where it cuts repetitive work.",
    tags: ["SaaS", "Applications", "Full-Stack", "Workflow Automation"],
    project: "orgavents",
    tint: "green",
  },
  {
    id: "ui-ux-design",
    index: 3,
    title: "Web Design & UI/UX",
    summary:
      "Clean, intuitive, and user-friendly interfaces that balance visual appeal with functionality, creating better digital experiences.",
    tags: ["UI/UX", "Web Design", "Prototyping"],
    project: "mystique",
    tint: "violet",
  },
  {
    id: "game-development",
    index: 4,
    title: "Game Development",
    summary:
      "Developing interactive games and digital experiences, combining programming, mechanics, and creativity to bring ideas to life.",
    tags: ["Game Development", "Programming", "Interactive Design"],
    project: "pencil-whiskers",
    tint: "pink",
  },
];
