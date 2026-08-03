import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import React from "react";
import { router } from "./configs/RoutesConfig.tsx";
import "@/app/styles/global.scss";

createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <RouterProvider router={ router } />
    </React.StrictMode>,
);
