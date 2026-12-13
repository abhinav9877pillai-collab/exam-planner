/* schedule.js
   All plan data lives here. Edit this file to change exams, sessions,
   module names, or video links. Everything else reads from it. */

const yt = (query) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

const EXAMS = [
  { subject: "maths",      date: "2026-12-16", time: "11:15 am to 1:15 pm" },
  { subject: "mechanics",  date: "2026-12-18", time: "11:15 am to 1:00 pm" },
  { subject: "dlc",        date: "2026-12-21", time: "11:15 am to 1:00 pm" },
  { subject: "physics",    date: "2026-12-23", time: "11:15 am to 1:00 pm" },
  { subject: "structured", date: "2026-12-26", time: "Check batch time on the FE notice board" },
];

const SUBJECTS = {
  maths: {
    name: "Engineering Mathematics-I",
    code: "BSC12",
    color: "var(--c-maths)",
    modules: [
      "Complex Numbers",
      "Hyperbolic and Logarithmic Functions",
      "Z-Transforms",
      "Partial Differentiation and Applications",
      "Linear Algebra (Matrices)",
      "Linear Systems and Computational Methods",
    ],
    videos: [
      { label: "Complex numbers: notes and examples (Lamar University)", source: "AAP", url: "https://tutorial.math.lamar.edu/Classes/Alg/ComplexNumbers.aspx" },
      { label: "Hyperbolic functions and logarithms (Lamar University)", source: "AAP", url: "https://tutorial.math.lamar.edu/Classes/CalcII/HyperbolicFunctions.aspx" },
      { label: "Linear algebra intuition (3Blue1Brown)", source: "YouTube", url: yt("3Blue1Brown essence of linear algebra") },
      { label: "Z-transform inverse, binomial and convolution", source: "YouTube", url: yt("Z transform inverse binomial convolution method") },
      { label: "Linear algebra full course (MIT OCW 18.06)", source: "MIT OCW", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/" },
    ],
  },
  mechanics: {
    name: "Engineering Mechanics",
    code: "ESC02T",
    color: "var(--c-mechanics)",
    modules: [
      "System of Coplanar Forces",
      "Centroid",
      "Equilibrium",
      "Friction",
      "Kinematics of Particles",
      "Kinematics of Rigid Bodies",
    ],
    videos: [
      { label: "Engineering Mechanics course (NPTEL)", source: "AAP", url: "https://nptel.ac.in/courses/112106286" },
      { label: "Friction and inclined plane numericals", source: "YouTube", url: yt("engineering mechanics friction inclined plane numericals") },
      { label: "Centroid of composite areas", source: "YouTube", url: yt("centroid of composite area engineering mechanics") },
      { label: "Instantaneous centre of rotation (ICR)", source: "YouTube", url: yt("instantaneous centre of rotation ICR velocity analysis") },
    ],
  },
  dlc: {
    name: "Digital Logic Circuits",
    code: "ESC03T",
    color: "var(--c-dlc)",
    modules: [
      "Fundamentals of Digital Design",
      "Combinational Circuits",
      "Elements of Sequential Logic Design",
      "Sequential Logic Design",
      "Introduction to VHDL",
      "Programmable Logic Devices",
    ],
    videos: [
      { label: "Number systems and codes (AAP lecture)", source: "AAP", url: "https://www.youtube.com/watch?v=crSGS1uBSNQ" },
      { label: "1's and 2's complement (AAP lecture)", source: "AAP", url: "https://www.youtube.com/watch?v=6Tt-RA6KD30" },
      { label: "Logic gates and Boolean algebra (AAP lecture)", source: "AAP", url: "https://www.youtube.com/watch?v=pl0VDk-XhjE" },
      { label: "Digital Logic Circuits full course (NPTEL)", source: "AAP", url: "http://nptel.ac.in/courses/117106086/" },
      { label: "Mealy and Moore state machines", source: "YouTube", url: yt("Mealy Moore state machine design digital electronics") },
    ],
  },
  physics: {
    name: "Engineering Physics",
    code: "BSC10T",
    color: "var(--c-physics)",
    modules: [
      "Crystallography",
      "Semiconductor Physics",
      "Semiconductor Conductivity",
      "Semiconductor Devices",
      "Engineering Materials and Applications",
      "Lasers",
      "Introduction to Quantum Physics",
    ],
    videos: [
      { label: "Crystallography: Miller indices and Bragg's law", source: "YouTube", url: yt("Miller indices Bragg's law crystallography lecture") },
      { label: "Semiconductors: Fermi level and conductivity", source: "YouTube", url: yt("semiconductor physics Fermi level conductivity lecture") },
      { label: "PN junction, Zener diode and LED", source: "YouTube", url: yt("PN junction diode Zener LED physics lecture") },
      { label: "He-Ne laser and population inversion", source: "YouTube", url: yt("He-Ne laser population inversion lecture") },
      { label: "de Broglie wavelength and particle in a box", source: "YouTube", url: yt("de Broglie wavelength particle in a box lecture") },
    ],
  },
  structured: {
    name: "Structured Programming",
    code: "VSEC01T",
    color: "var(--c-structured)",
    modules: [
      "Syntax and Control Flow",
      "Functions",
      "Arrays",
      "Pointers",
      "Coding Practice",
    ],
    videos: [
      { label: "CS50 Introduction to Computer Science (free, Harvard)", source: "Course", url: "https://cs50.harvard.edu/x/" },
      { label: "C pointers and arrays explained", source: "YouTube", url: yt("C programming pointers and arrays explained") },
      { label: "C functions and control flow tutorial", source: "YouTube", url: yt("C programming functions loops tutorial") },
    ],
  },
};

/* Each session is one block of study. "modules" are module numbers
   from the subject's module list above. */
const SESSIONS = [
  { id: "d13a", date: "2026-12-13", subject: "maths", title: "Maths: Modules 1 to 3", hours: 6, modules: [1, 2, 3] },
  { id: "d13b", date: "2026-12-13", subject: "maths", title: "Maths numericals", hours: 1, modules: [1, 2, 3] },

  { id: "d14a", date: "2026-12-14", subject: "maths", title: "Maths: Modules 4 to 6", hours: 6, modules: [4, 5, 6] },
  { id: "d14b", date: "2026-12-14", subject: "maths", title: "Maths numericals", hours: 1, modules: [4, 5, 6] },

  { id: "d15a", date: "2026-12-15", subject: "maths", title: "Maths full revision and mixed paper", hours: 6, modules: [1, 2, 3, 4, 5, 6] },
  { id: "d15b", date: "2026-12-15", subject: "maths", title: "Maths formula sheet", hours: 1, modules: [1, 2, 3, 4, 5, 6] },

  { id: "d16a", date: "2026-12-16", subject: "maths", title: "Maths recall (exam day)", hours: 0.5, modules: [] },
  { id: "d16b", date: "2026-12-16", subject: "mechanics", title: "Mechanics: Modules 1 to 3", hours: 3, modules: [1, 2, 3] },
  { id: "d16c", date: "2026-12-16", subject: "mechanics", title: "Mechanics numericals", hours: 1, modules: [1, 2, 3] },

  { id: "d17a", date: "2026-12-17", subject: "mechanics", title: "Mechanics: Modules 4 to 6", hours: 3, modules: [4, 5, 6] },
  { id: "d17b", date: "2026-12-17", subject: "mechanics", title: "Mechanics numericals", hours: 2, modules: [4, 5, 6] },

  { id: "d18a", date: "2026-12-18", subject: "mechanics", title: "Mechanics recall (exam day)", hours: 0.5, modules: [] },
  { id: "d18b", date: "2026-12-18", subject: "dlc", title: "DLC: Modules 1 and 2", hours: 3, modules: [1, 2] },
  { id: "d18c", date: "2026-12-18", subject: "dlc", title: "DLC practice problems", hours: 1, modules: [1, 2] },

  { id: "d19a", date: "2026-12-19", subject: "dlc", title: "DLC: Modules 3 to 6", hours: 3, modules: [3, 4, 5, 6] },
  { id: "d19b", date: "2026-12-19", subject: "physics", title: "Physics: Modules 1 to 3", hours: 3, modules: [1, 2, 3] },

  { id: "d20a", date: "2026-12-20", subject: "physics", title: "Physics: Modules 4 to 7", hours: 3, modules: [4, 5, 6, 7] },
  { id: "d20b", date: "2026-12-20", subject: "dlc", title: "DLC K-maps and state machines", hours: 2, modules: [1, 2, 3, 4] },
  { id: "d20c", date: "2026-12-20", subject: "dlc", title: "DLC timed mini-paper", hours: 1, modules: [1, 2, 3, 4] },

  { id: "d21a", date: "2026-12-21", subject: "dlc", title: "DLC recall (exam day)", hours: 0.5, modules: [] },
  { id: "d21b", date: "2026-12-21", subject: "physics", title: "Physics formula recall", hours: 1, modules: [1, 2, 3, 4, 5, 6, 7] },

  { id: "d22a", date: "2026-12-22", subject: "physics", title: "Physics revision and numericals", hours: 3, modules: [1, 2, 3, 4, 5, 6, 7] },
  { id: "d22b", date: "2026-12-22", subject: "physics", title: "Short Physics paper", hours: 2, modules: [1, 2, 3, 4, 5, 6, 7] },
  { id: "d22c", date: "2026-12-22", subject: "structured", title: "C basics: syntax and control flow", hours: 2, modules: [1] },

  { id: "d23a", date: "2026-12-23", subject: "physics", title: "Physics recall (exam day)", hours: 0.5, modules: [] },
  { id: "d23b", date: "2026-12-23", subject: "structured", title: "Functions and arrays", hours: 3, modules: [2, 3] },
  { id: "d23c", date: "2026-12-23", subject: "structured", title: "Short programs", hours: 2, modules: [2, 3] },

  { id: "d24a", date: "2026-12-24", subject: "structured", title: "Pointers and coding problems", hours: 3, modules: [4, 5] },
  { id: "d24b", date: "2026-12-24", subject: "structured", title: "Trace three programs by hand", hours: 1, modules: [4, 5] },

  { id: "d25a", date: "2026-12-25", subject: "structured", title: "Coding problems", hours: 2, modules: [5] },
  { id: "d25b", date: "2026-12-25", subject: "structured", title: "Quick recall of all subjects", hours: 1, modules: [] },

  { id: "d26a", date: "2026-12-26", subject: "structured", title: "Structured recall (exam day)", hours: 0.5, modules: [] },
];