import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@hyperframes/player";
import "./stile.css";
import { App } from "./App";
import { Porta } from "./Porta";

if (window.apex.piattaforma === "darwin") document.documentElement.classList.add("mac");
createRoot(document.getElementById("radice")!).render(<StrictMode><Porta><App /></Porta></StrictMode>);
