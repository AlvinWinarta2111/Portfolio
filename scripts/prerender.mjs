// Puts the text of the page into dist/public/index.html, so search engines, link previews and slow phones get it without JavaScript.
import { readFile, rm, writeFile } from "node:fs/promises";

const page = new URL("../dist/public/index.html", import.meta.url);
const server = new URL("../dist/server/", import.meta.url);
const { render } = await import(new URL("entry-server.js", server));
const html = await readFile(page, "utf8");
if (!html.includes("<!--app-->")) throw new Error("index.html has no <!--app--> mark");
await writeFile(page, html.replace("<!--app-->", () => render()));
await rm(server, { recursive: true });
console.log("index.html now holds the page text");
