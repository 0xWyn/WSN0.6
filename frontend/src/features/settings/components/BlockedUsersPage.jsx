import { useNavigate } from "react-router-dom";

export default function BlockedUsersPage() {
    const blockedIds = Array.from({ length: 5 }, () => crypto.randomUUID());

    const blockedEntities = blockedIds.map((id) => ({
        _id: id,
        username: Math.random().toString(36).slice(2),
        name: Math.random().toString(36).slice(2),
        bio: Math.random().toString(36).slice(2),
    }));

    return (
        <div className="mt-2 border rounded-[10px] border-white/90">
            {blockedIds.length > 0 ? (
                <div className="space-y-2 p-4 rounded-[20px] flex-1 flex flex-col items-center">
                    {Object.values(blockedEntities).map((user) => {
                        return (
                            <div
                                key={user._id}
                                className={`relative w-full flex flex-col justify-between rounded-2xl border border-white/90 bg-slate-700/10 backdrop-blur-md p-2 transition-all duration-200 hover:bg-white/90 shadow-[0_6px_20px_rgba(20,10,17,0.01)]`}
                            >
                                {/* User */}
                                <div className="flex items-center gap-3 w-full">
                                    {/* Avatar */}
                                    <button
                                        // onClick={viewAccount}
                                        className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-amber-200 to-sky-300 ring-2 ring-white/80 shadow-sm transition-transform duration-200 hover:scale-[1.03] active:scale-95"
                                        aria-label={`View ${user.username}'s profile`}
                                    >
                                        {user?.avatar?.url ? (
                                            <img
                                                src={user.avatar.url}
                                                alt=""
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <span className="flex h-full w-full items-center justify-center text-lg font-bold text-slate-700">
                                                {user.username
                                                    ?.charAt(0)
                                                    .toUpperCase()}
                                            </span>
                                        )}
                                    </button>

                                    {/* User Information */}

                                    <button
                                        // onClick={viewAccount}
                                        className="min-w-0 flex-1 text-left rounded-xl py-1 transition-colors w-full"
                                    >
                                        <div className="flex items-center justify-between gap-2 min-w-0">
                                            <span className="truncate text-sm font-medium text-slate-800">
                                                {user.name}
                                            </span>
                                        </div>
                                        <div className="mt-0.5 flex flex-col gap-2">
                                            <span className="truncate text-xs text-slate-500">
                                                @{user.username}
                                            </span>
                                        </div>
                                    </button>
                                </div>

                                {/* {user.bio && (
                                    <p className="font-normal text-sm mt-2 text-slate-700">
                                        {user.bio}
                                    </p>
                                )} */}

                                {/* Menu */}
                                {/* {!isCurrentUser && (
                <div className="relative shrink-0" ref={menuRef}>
                    <button
                        onClick={() => setShowMenu((v) => !v)}
                        aria-label={`Actions for ${user.username}`}
                        aria-expanded={showMenu}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100/80 hover:text-slate-700 active:scale-[1.2] transition-all duration-300 ${showMenu ? "bg-slate-100/80 text-slate-700" : ""} `}
                    >
                        <EllipsisHorizontal />
                    </button>

                    {showMenu && <MemberMenu member={member} />}
                </div>
            )} */}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="w-full flex justify-center px-6 mt-6">
                    <div className="rounded-[24px] border border-dashed border-slate-200 bg-white/30 backdrop-blur-xl px-6 py-10 text-center w-full">
                        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl text-lg">
                            ✦
                        </div>

                        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
                            No blocked users.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
