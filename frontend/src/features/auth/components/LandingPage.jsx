import { Outlet, useLocation } from "react-router-dom";
import ErrorPopup from "../../../components/ui/ErrorPopup";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";

export default function LandingPage() {
    const location = useLocation();
    const pathname = location.pathname.split("/")[2];
    const { error, setError } = useAuth();

    const context = {
        "sign-up": {
            subtitle: "Welcome",
            subtext: "Create an account to continue",
        },
        login: {
            subtitle: "Welcome back!",
            subtext: "Sign in to continue",
        },
    };

    return (
        <div className="w-full h-full flex flex-col items-center p-6 relative gap-4">
            <div className="flex p-2">
                <div className="flex flex-col items-center">
                    <h1 className="text-6xl font-medium text-slate-700">
                        rebel social
                    </h1>
                    <p className="text-lg mt-4 text-slate-700">
                        {context[pathname].subtext}
                    </p>
                </div>
            </div>
            <Outlet />

            {error && (
                <ErrorPopup error={error} clearError={() => setError(null)} />
            )}
        </div>
    );
}
