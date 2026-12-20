import PostContainer from "../../feed/components/PostContainer";
import PostSkeleton from "../../feed/components/PostSkeleton";
import { useFeed } from "../../feed/context/FeedProvider";
import { useHome } from "../hooks/useHome";
import LocNav from "../../navigation/components/LocNav";
import Plus from "../../../components/icons/plus";
import { useState } from "react";
import CreatePost from "../../feed/components/CreatePost";
import { icons } from "../../../components/icons/slickNav-icons";
export default function Homepage() {
    const { setCurrentPage } = useHome();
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

    return (
        <div className="w-full min-h-screen relative bg-[#f8fafc] flex-1">
            {/* Ambient background */}
            <div className="pointer-events-none fixed z-0 inset-0 overflow-hidden">
                <div className="absolute left-80 lg:right-1/3 top-0 size-[26rem] lg:size-[40rem] rounded-full bg-amber-200/10 blur-3xl" />
                <div className="absolute bottom-0 right-0 size-[32rem] rounded-full bg-sky-100/30 blur-3xl" />
            </div>
            <div className="sticky top-0 flex items-center z-30 justify-between border-b border-white/60 bg-white/60 pr-4 backdrop-blur-xl">
                <LocNav current="Home" redirect={false} />
                <span className="block lg:hidden">{icons.Notifications}</span>
                {/* <SecondaryNavigation /> */}
            </div>

            {showCreate && (
                <div className="fixed w-full h-full bg-slate-950/50 backdrop-blur-xs z-100 inset-0 flex items-center justify-center">
                    <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200">
                        <CreatePost closeModal={() => setShowCreate(false)} />
                    </div>
                </div>
            )}

            <div className="relative mx-auto flex w-full max-w-4xl px-8 py-8 sm:px-6 lg:py-8 flex-col gap-">
                <button
                    onClick={() => setShowCreate(true)}
                    className="fixed p-6 bg-white text-slate-950 font-bold rounded-full right-10 bottom-30 lg:right-40 flex items-center z-50 justify-center shadow-md hover:bg-slate-50 hover:scale-[1.05] active:scale-[0.99] transition-all duration-300"
                >
                    <Plus size="10" />
                </button>

                {feedLoad.global ? (
                    <section className="flex flex-col divide-y divide-slate-100 overflow-hidden rounded-[24px] border border-slate-200/70 bg-white/70">
                        {[1, 2, 3].map((item) => (
                            <PostSkeleton key={item} />
                        ))}
                    </section>
                ) : globalPostIds.length > 0 ? (
                    <div className="flex flex-col relative">
                        <div className="flex justify-around items-center my-2 rounded-[12px] py-2 px-3 backdrop-blur-sm gap-3 sticky top-10">
                            {Object.values(buttons).map((button) => {
                                const Icon = button.icon;

                                return (
                                    <button
                                        key={button.title}
                                        className="font-semibold tracking-tight text-slate-900 border border-white/60 bg-white/80 backdrop-blur-md rounded-[12px] py-2 px-3 shadow-xs w-full flex items-center justify-center gap-2"
                                    >
                                        <span className="text-slate-500 !font-normal border rounded-md p-1 border-slate-200 bg-slate-100">
                                            {Icon}
                                        </span>
                                        <span>
                                            {button.title}
                                            <span className="text-slate-500 !font-normal ml-1 text-sm -mb-1">
                                                {button.stat}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <PostContainer posts={globalPostIds} />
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
