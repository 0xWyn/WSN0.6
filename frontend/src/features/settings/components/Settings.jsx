import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AmbientBackground from "../../../components/ui/AmbientBackground";
import LocNav from "../../navigation/components/LocNav";
import AccountInformation from "./AccountInformation";
import SecuritySettings from "./SecuritySettings";

export default function Settings() {
    const location = useLocation();
    const isChildPage = location.pathname !== "/settings";

    const [edits, setEdits] = useState({});
    const showDialog = Object.values(edits).length > 0;

    const list = {
        "account-information": {
            title: "My Account",
            component: AccountInformation,
        },
        security: {
            title: "Security",
            component: SecuritySettings,
        },
        "account-management": {
            title: "Account Management",
            component: null,
        },
    };

    useEffect(() => {
        console.log(edits);
    }, [edits]);

    return (
        <div className="w-full min-h-screen bg-[#f8fafc] relative flex flex-col">
            {/* Navigation */}
            <div className="sticky top-0 z-50 w-full backdrop-blur-2xl bg-white/60">
                <LocNav current="Settings" />
            </div>

            {/* Main */}
            <div className="p-6 flex-1 min-h-0 flex items-center justify-center w-full h-full bg-slate-700/2">
                <AmbientBackground />

                <div className="relative z-10 w-full h-full max-w-5xl rounded-[28px] md:px-10 md:py-8 overflow-hidden">
                    {isChildPage ? (
                        <Outlet />
                    ) : (
                        <div className="w-full flex flex-col gap-6">
                            {Object.entries(list).map(([key, value]) => {
                                const Component = value?.component;

                                return (
                                    <div
                                        key={key}
                                        className="rounded-[18px] p-2 md:p-8 md:px-14 transition-all duration-300 bg-white/40 backdrop-blur-xl border border-white/90 shadow-[0_10px_20px_rgba(0,0,0,0.05)]"
                                    >
                                        <h2 className="text-xl font-medium md:px-0 px-6">
                                            {value.title}
                                        </h2>
                                        <div className="">
                                            {Component && (
                                                <Component
                                                    setEdits={setEdits}
                                                />
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
