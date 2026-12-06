import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { addCollection } from "@iconify/react";
import tablerIcons from "@iconify-json/tabler/icons.json";
import App from "./App";
import "./index.css";

addCollection(tablerIcons);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
