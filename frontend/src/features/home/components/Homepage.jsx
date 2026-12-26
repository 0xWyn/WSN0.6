import PostContainer from "../../feed/components/PostContainer";
import PostSkeleton from "../../feed/components/PostSkeleton";
import { useFeed } from "../../feed/context/FeedProvider";
import { useHome } from "../hooks/useHome";
import LocNav from "../../navigation/components/LocNav";
import Plus from "../../../components/icons/plus";
import { useEffect, useState } from "react";
import CreatePost from "../../feed/components/CreatePost";
import { icons } from "../../../components/icons/slickNav-icons";
import SquarePen from "../../../components/icons/square-pen";

import TopBar from "../../../components/ui/TopBar";
export default function Homepage() {
    const { setCurrentPage } = useHome();
    const [selectedFeed, setSelectedFeed] = useState("For You");

    const [showCreate, setShowCreate] = useState(false);

    const { feedLoad, globalPostIds } = useFeed();

    const buttons = {
        "for-you": {
            title: "For You",
            icon: "+",
        },
        following: {
            title: "Following",
            icon: "-",
        },
    };

    const [scrollDirection, setScrollDirection] = useState("up");

    useEffect(() => {
        let lastScrollY = 0;

        const handleScroll = (e) => {
            const scrollElement =
                e.target === document ? document.scrollingElement : e.target;

            const currentScrollY = scrollElement.scrollTop;

            if (currentScrollY <= 0) {
                setScrollDirection("up");
            } else if (currentScrollY > lastScrollY) {
                setScrollDirection("down");
            } else if (currentScrollY < lastScrollY) {
                setScrollDirection("up");
            }

            lastScrollY = currentScrollY;
        };

        window.addEventListener("scroll", handleScroll, true);

        return () => window.removeEventListener("scroll", handleScroll, true);
    }, []);

    return (
        <div className="w-full min-h-screen relative bg-[#f8fafc] flex-1">
            {/* Ambient background */}
            <div className="pointer-events-none fixed z-0 inset-0 overflow-hidden">
                <div className="absolute left-80 lg:right-1/3 top-0 size-[26rem] lg:size-[40rem] rounded-full bg-amber-200/10 blur-3xl" />
                <div className="absolute bottom-0 right-0 size-[32rem] rounded-full bg-sky-100/30 blur-3xl" />
            </div>

            <div
                className={`sticky top-0 z-50 w-full backdrop-blur-2xl bg-white/60 transition-transform duration-300 ease-in-out ${
                    scrollDirection === "down"
                        ? "-translate-y-full md:-translate-y-0"
                        : "translate-y-0 md:translate-y-0"
                }`}
            >
                <div className="block md:hidden">
                    <TopBar />
                </div>

                <div className="h-14 flex items-center w-full transition-all duration-300 lg:px-32">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.9))]" />
                    {Object.values(buttons).map((button) => {
                        const Icon = button.icon;
                        const isSelected = selectedFeed === button.title;
                        return (
                            <button
                                key={button.title}
                                onClick={() => setSelectedFeed(button.title)}
                                className="font-medium text-slate-900 bg-white/50 backdrop-blur-md h-full w-full flex flex-col items-center justify-center gap-2 transition-all duration-300 relative"
                            >
                                <span className="text-[10px] md:text-sm">
                                    {button.title}
                                </span>
                                {isSelected && (
                                    <span
                                        className={`h-[5px] w-1/3 bg-slate-500 absolute bottom-0 rounded-full transition-all duration-100 animate-in fade-in`}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {showCreate && (
                <div className="fixed w-full h-full bg-slate-950/50 backdrop-blur-xs z-100 inset-0 flex items-center justify-center">
                    <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200">
                        <CreatePost closeModal={() => setShowCreate(false)} />
                    </div>
                </div>
            )}

            <div className="relative mx-auto flex w-full max-w-5xl lg:px-8 flex-col gap-">
                <button
                    onClick={() => setShowCreate(true)}
                    className="fixed p-4 bg-white text-slate-500 font-bold rounded-full right-16 bottom-30 lg:right-40 flex items-center z-50 justify-center shadow-md hover:bg-white hover:scale-[1.2] hover:shadow-xl hover:text-slate-700 active:scale-[0.99] transition-all duration-300"
                >
                    <SquarePen size="20" />
                </button>

                {feedLoad.global ? (
                    <section className="flex flex-col divide-y divide-slate-100 overflow-hidden rounded-[24px] border border-slate-200/70 bg-white/70">
                        {[1, 2, 3].map((item) => (
                            <PostSkeleton key={item} />
                        ))}
                    </section>
                ) : globalPostIds.length > 0 ? (
                    <div className="flex flex-col relative">
                        <section className="w-full rounded-[8px] px-4 md:px-16 pt-2 pb-10 border border-white/90 bg-white/40 backdrop-blur-xl shadow-[0_10px_20px_rgba(0,0,0,0.05)] mb-16 md:my-0">
                            <PostContainer posts={globalPostIds} />
                        </section>
                    </div>
                ) : (
                    <section className="rounded-[24px] border border-dashed border-slate-200 bg-white/50 px-6 py-14 text-center">
                        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-lg">
                            ✦
                        </div>
                        <h3 className="mt-4 text-sm font-semibold text-slate-900">
                            Nothing here yet
                        </h3>
                        <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-slate-500">
                            Be the first to start a conversation.
                        </p>
                    </section>
                )}
            </div>
        </div>
    );
}
