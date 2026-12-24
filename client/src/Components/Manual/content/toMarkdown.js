import { basics, guides, intro, questions } from "./index.js";

const image = (name, size, alt, width) =>
  `<img src="../client/public/manual-images/${name}-${size}.webp" alt="${alt}" width="${width}">`;

// Several chapters have the same name in two guides, so the links use their own anchor
const chapterText = ({ id, title, text, steps = [], notes = [], shot }, prefix) =>
  [
    `<a id="${prefix}-${id}"></a>\n\n### ${title}`,
    text,
    steps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    notes.map((note) => `> 💡 ${note}`).join("\n>\n"),
    shot && `${image(shot.name, "desktop", shot.alt, 560)} ${image(shot.name, "mobile", `${shot.alt}, en el celular`, 162)}`,
  ].filter(Boolean);

const links = (chapters, prefix) => chapters.map(({ id, title }) => `  - [${title}](#${prefix}-${id})`);

// The manual of the app as docs/MANUAL.md, to read it on GitHub
export const toMarkdown = () =>
  [
    "<!-- Generado con `npm run manual:docs` (en client/) desde client/src/Components/Manual/content/. No lo edites a mano. -->",
    `<p align="center"><img src="../client/src/Assets/Imgs/logo.png" alt="Justina.io" width="180"></p>`,
    `# ${intro.title}`,
    intro.text,
    "Es el mismo manual que se abre desde la app, en **Ayuda** o en `/manual`.",
    [
      "- [Primeros pasos](#primeros-pasos)",
      ...links(basics, "primeros-pasos"),
      ...guides.flatMap(({ name, slug, chapters }) => [`- [${name}](#${slug})`, ...links(chapters, slug)]),
      "- [Preguntas frecuentes](#preguntas-frecuentes)",
    ].join("\n"),
    "## Primeros pasos",
    ...basics.flatMap((chapter) => chapterText(chapter, "primeros-pasos")),
    ...guides.flatMap(({ name, slug, summary, chapters }) => [
      `## ${name}`,
      summary,
      ...chapters.flatMap((chapter) => chapterText(chapter, slug)),
    ]),
    "## Preguntas frecuentes",
    ...questions.flatMap(({ question, answer }) => [`**${question}**`, answer]),
  ].join("\n\n") + "\n";
