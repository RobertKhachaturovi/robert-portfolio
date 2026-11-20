export const PORTFOLIO_SECTION_COUNT = 5;

export const PORTFOLIO_LABELS = {
  scrollHint: "Scroll down — the astronaut will walk on",
  heroScrollHint: "Scroll up — the astronaut will walk on",
  aboutHeading: "About me",
  skillsHeading: "Skills",
  skillsViewAll: "Show all",
  skillsShowLess: "Show less",
  skillsShowing: "Showing",
  skillsOf: "of",
  skillsLabel: "skills",
  skillsFilterAll: "All",
  projectsHeading: "Проекты",
  projectsSubtitle: "Немного моих последних работ",
  projectsViewAll: "Все проекты",
  projectsShowLess: "Свернуть",
  contactHeading: "Let's connect",
  contactLead:
    "Tell me about your idea — we can start the journey together.",
  contactLeadExtra:
    "Questions about a project or collaboration? Send a message below.",
  formName: "Name",
  formEmail: "Email",
  formMessage: "Message",
  formMessagePlaceholder: "Message...",
  formSubmit: "Send Message",
  formSending: "Sending…",
  formSuccess: "Thanks! Your message was sent.",
  formError: "Could not send. Please try again later.",
  retryLoad: "Try again",
  loadError: "Could not load portfolio content.",
} as const;

/** Planet accent / sky pairs from reference PAL */
export const PORTFOLIO_PALETTE: [number, number][] = [
  [0x4fd1a5, 0x0b1550],
  [0x5ab6ff, 0x120f4a],
  [0xa07bff, 0x0a2060],
  [0x4fe3d0, 0x130f45],
  [0xc4ea3a, 0x0e1a4d],
];