import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown } from "../../../components/icons/chevron-down";
import { ChevronLeft } from "../../../components/icons/chevron-left";
import { icons } from "../../../components/icons/slickNav-icons";
import { useAuth } from "../../auth/context/AuthProvider";
import { useCurrentUser } from "../../auth/hooks/useCurrentUser";
import { useClan } from "../../clans/context/ClanProvider";
import { useEntities } from "../../global/EntityProvider";
import { useNotification } from "../../notification/context/NotificationProvider";

function ClanMenu({ clan }) {}
export default function SlickNav() {
    const user = useCurrentUser();
    const { setShowClanModal, activeClan } = useClan();
    const { entities, myClanIds } = useEntities();
    const { unread } = useNotification();

    const unreadCount = unread.length;

    const location = useLocation();
    const [showBottomMenu, setShowBottomMenu] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    const menuRef = useRef(null);

    const pathname = location.pathname;

    const sections = [
        {
            name: "Home",
            path: "/home",
            active: pathname === "/" || pathname === "/home",
        },
        {
            name: "Messages",
            path: "/chats",
            active: pathname.startsWith("/chats"),
        },
        {
            name: "Notifications",
            path: "/notifications",
            active: pathname.startsWith("/notifications"),
        },
        {
            name: "Search",
            path: "/explore",
            active: pathname.startsWith("/explore"),
        },
        {
            name: "Profile",
            path: `/user/${user._id}`,
            active: pathname === `/user/${user._id}`,
        },
        {
            name: "Settings",
            path: "/settings",
            active: pathname.startsWith("/settings"),
        },
    ];

    const isActiveSection = (path) => pathname.startsWith(path);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowBottomMenu(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <aside className="fixed bottom-0 w-full z-10 bg-white/30 md:bg-white/20 backdrop-blur-3xl border border-white/25 items-center rounded-t-[20px] md:rounded-none md:border-r md:items-start md:relative md:h-dvh flex md:flex-col md:justify-start md:w-[80px] lg:w-1/4 overflow-hidden">
            <nav className="bg-white/80 m-2 rounded-[20px] border border-white/60 backdrop-blur-xl flex items-center p-2 justify-around w-full shadow-[0_2px_10px_rgba(120,100,100,0.1)] md:shadow-none md:h-full md:bg-white/20 md:flex-col md:flex-1 md:min-h-0 md:justify-around md:items-center lg:justify-center lg:gap-2 lg:flex-none lg:h-auto lg:gap-1 lg:items-start lg:p-2">
                {sections.map((section) => {
                    const { path, name } = section;
                    const Icon = icons[name];
                    return (
                        <Link
                            key={name}
                            to={path}
                            className={`${
                                name === "Notifications" && "hidden lg:block"
                            } w-full`}
                        >
                            <div
                                className={`relative group flex flex-col items-center py-2 justify-center rounded-[14px] md:rounded-[24px] lg:flex-row lg:justify-start lg:gap-4 lg:px-4 lg:py-3 transition-all duration-300 border ${
                                    isActiveSection(path)
                                        ? "border border-white/80 bg-white/80 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.08)]"
                                        : "border border-transparent text-slate-600 hover:border-white/40 hover:bg-white/40 hover:text-slate-900"
                                }
                            `}
                            >
                                <span
                                    className={`transition-colors ${
                                        isActiveSection(path)
                                            ? "text-slate-900"
                                            : "text-slate-500 group-hover:text-slate-700"
                                    }`}
                                >
                                    <Icon className="size-5 md:size-7" />
                                </span>

                                <span className="text-xs md:hidden lg:block lg:text-base lg:font-medium ">
                                    {name}
                                </span>

                                {name === "Notifications" && (
                                    <span
                                        className={`${unreadCount > 0 ? "opacity-100" : "opacity-0"} size-2 bg-amber-500 rounded-full absolute bottom-full top-2 right-4`}
                                    />
                                )}
                            </div>
                        </Link>
                    );
                })}

                <Link to={"/my-clans"} className={`w-full lg:hidden`}>
                    <div
                        className={`flex-col transition-colors flex items-center justify-center rounded-[14px] md:rounded-[24px] py-2 ${
                            isActiveSection("/my-clans")
                                ? "border border-white/80 bg-white/80 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.08)]"
                                : "border border-transparent text-slate-600 hover:border-white/40 hover:bg-white/40 hover:text-slate-900"
                        }`}
                    >
                        <span
                            className={`transition-colors ${
                                isActiveSection("/my-clans")
                                    ? "text-slate-900"
                                    : "text-slate-500 group-hover:text-slate-700"
                            }`}
                        >
                            {icons.Clans({ className: "size-5 md:size-7" })}
                        </span>

                        <span className="text-xs md:hidden lg:block lg:text-base lg:font-medium ">
                            Clans
                        </span>
                    </div>
                </Link>
            </nav>

            <div className="px-4 hidden lg:flex lg:flex-1 lg:min-h-0 lg:overflow-hidden w-full">
                <div className="flex flex-col rounded-[32px] border border-white/60 bg-white/40 p-4 shadow-[0_10px_40px_rgba(15,23,42,0.05)] w-full mb-4">
                    <div className="mb-4 flex items-center justify-between">
                        <Link to={"/my-clans"}>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 hover:underline transition-all duration-300">
                                My Clans
                            </h3>
                        </Link>

                        <span className="rounded-full bg-white/70 px-2 py-1 text-xs font-medium text-slate-600">
                            {myClanIds?.length ?? "0"}
                        </span>
                    </div>

                    {/* Clans */}
                    <div className="flex-1 min-h-0 overflow-y-auto pr-1">
                        {myClanIds?.map((id) => {
                            const isActive = pathname.split("/").includes(id);

                            const clan = entities?.clans?.[id] || null;
                            return (
                                <Link key={id} to={`/c/${id}`}>
                                    <div
                                        className={`flex items-center gap-3 rounded-2xl px-3 py-2 transition-all duration-300 my-1 ${
                                            isActive
                                                ? "bg-white/80 shadow-sm"
                                                : "hover:bg-white/50"
                                        }`}
                                    >
                                        <div className="flex h-8 w-8 overflow-hidden items-center justify-center rounded-full shrink-0 bg-gradient-to-br from-amber-200 to-sky-200 text-xs font-bold text-slate-800">
                                            {clan?.avatar ? (
                                                <img
                                                    src={clan.avatar.url}
                                                    alt={clan.name}
                                                    className="object-cover w-full h-full shrink-0 rounded-full"
                                                />
                                            ) : (
                                                <p>{clan?.name?.charAt(0)}</p>
                                            )}
                                        </div>

                                        <span className="truncate text-sm font-medium text-slate-700">
                                            {clan?.name}
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Clans Section */}
                    <div className="mt-6 flex flex-col gap-2">
                        <button
                            onClick={() => setShowClanModal(true)}
                            className="rounded-2xl border border-dashed border-slate-300 bg-white/50 px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:bg-slate-100/30 active:bg-slate-100/70 duration-300"
                        >
                            + Create Clan
                        </button>

                        <Link to="/clans">
                            <div className="rounded-2xl px-4 py-2 text-center text-sm font-medium text-slate-600 transition hover:bg-white/50">
                                Explore Communities
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Bottom Section */}
            <div className="p-2 hidden lg:block w-full">
                <div ref={menuRef} className="relative w-full">
                    <div
                        className={`absolute bottom-[90px] left-0 right-0 z-20 transition-all duration-300 backdrop-blur-3xl bg-white/20 ${showBottomMenu ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none backdrop-blur-xl"}`}
                    >
                        <BottomMenu />
                    </div>

                    {/* Brand */}
                    <div
                        onClick={() => setShowBottomMenu((v) => !v)}
                        className={`relative z-10 rounded-[32px] border border-white/60 bg-white/40 p-5 py-2 cursor-pointer transition-all duration-300 ${
                            showBottomMenu
                                ? "shadow-[0_20px_50px_rgba(15,23,42,0.12)]"
                                : "hover:shadow-[0_10px_40px_rgba(15,23,42,0.08)] shadow-[0_20px_50px_rgba(15,23,42,0.05)]"
                        }`}
                    >
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br from-amber-300 to-sky-300 text-xl font-black text-slate-900 shadow-lg overflow-hidden shrink-0">
                                {user?.avatar?.url ? (
                                    <div className="w-full h-full">
                                        <img
                                            src={user?.avatar?.url}
                                            alt={user.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ) : (
                                    user?.username?.charAt(0)?.toUpperCase() ||
                                    "G"
                                )}
                            </div>

                            <div name="profile-link" className="min-w-0 flex-1">
                                <p className="truncate text-xs tracking-wider text-slate-500">
                                    Signed in as
                                </p>
                                <p className="truncate font-semibold text-slate-900">
                                    {user?.username || "Guest"}
                                </p>
                            </div>

                            <div
                                className={`transition-transform duration-300 size-5 flex items-center justify-center text-slate-500 ${showBottomMenu ? "rotate-180" : ""} `}
                            >
                                <ChevronDown />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
}

function BottomMenu() {
    const { logout } = useAuth();

    const actions = { Logout: () => logout(), "Add Account": () => {} };
    const options = ["Logout", "Add Account"];

    return (
        <div className="p-2 rounded-[28px] border border-white/80 bg-white/70 backdrop-blur-xl flex min-w-32 flex-col gap-1 shadow-[0_20px_60px_rgba(15,23,42,0.10)]">
            {options.map((option) => {
                return (
                    <button
                        key={option}
                        onClick={actions[option]}
                        className={`!px-3 !py-2 !rounded-[28px] text-left text-sm font-semibold text-slate-700 transition-all active:text-slate-100 duration-300 ${option === "Logout" ? "hover:bg-red-50" : "hover:bg-blue-600/20 active:bg-blue-900/30"}`}
                    >
                        {option}
                    </button>
                );
            })}
        </div>
    );
}
