import { Outlet } from "react-router-dom";

export const ProtectedRoute = () => {
    // Always allow access
    return <Outlet />;
};
