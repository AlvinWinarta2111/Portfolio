import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// The published page already holds the text as HTML (see scripts/prerender.mjs), so React only takes over.
const root = document.getElementById("root")!;
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
