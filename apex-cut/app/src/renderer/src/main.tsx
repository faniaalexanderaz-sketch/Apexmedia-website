import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@hyperframes/player";
import "./stile.css";
import { App } from "./App";
import { collega } from "./stato";

if (window.apex.piattaforma === "darwin") document.documentElement.classList.add("mac");
collega();
createRoot(document.getElementById("radice")!).render(<StrictMode><App /></StrictMode>);
