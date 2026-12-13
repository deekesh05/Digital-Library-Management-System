
import { Navigate } from "react-router-dom";

function getUserRole() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    try {
        const payload = JSON.parse(
            atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
        );

        const roles = payload.roles || [];

        if (roles.includes("ROLE_ADMIN") || roles.includes("ADMIN")) {
            return "ADMIN";
        }

        if (roles.includes("ROLE_MEMBER") || roles.includes("MEMBER")) {
            return "MEMBER";
        }

        return null;
    } catch {
        return null;
    }
}

function Dashboard() {
    const token = localStorage.getItem("token");
    const role = getUserRole();

    if (!token || !role) {
        return <Navigate to="/login" replace />;
    }

    if (role === "ADMIN") {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <Navigate to="/member/dashboard" replace />;
}

export default Dashboard;
