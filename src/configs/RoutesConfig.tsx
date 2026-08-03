import { createHashRouter } from "react-router-dom";
import { ROUTES } from "./RoutesConst";
import ApiConfigurationPage from "@/pages/ApiConfigurationPage/ApiConfigurationPage.tsx";


export const routesConfig = [
    {
        path: ROUTES.MAIN,
        element: <ApiConfigurationPage />,
    },
];

export const router = createHashRouter(routesConfig);