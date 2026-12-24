// Writes docs/MANUAL.md with the content of the manual of the app: npm run manual:docs
import { writeFileSync } from "node:fs";
import { toMarkdown } from "../src/Components/Manual/content/toMarkdown.js";

writeFileSync(new URL("../../docs/MANUAL.md", import.meta.url), toMarkdown());
