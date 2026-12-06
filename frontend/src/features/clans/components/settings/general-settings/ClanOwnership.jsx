import { useClan } from "../../../context/ClanProvider";
import { useClanAccess } from "../../../hooks/useClanAccess";
import { SendHorizontal } from "../../../../../components/icons/send-horizontal";

export default function ClanOwnership({ onTransfer }) {
    const { activeClan: clan } = useClan();

    if (!clan) return null;

    const { leader } = clan;
    const { isLeader } = useClanAccess(clan);

    // Fetch pending ownership transfer on launching modal;
    return (
        <div className="border border-white/60 bg-white/30 backdrop-blur-2xl rounded-[20px] p-4">
            <div>
                <h3 className="text-slate-700 text-sm font-medium">
                    Ownership
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    The leader currently owns this clan.
                </p>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-[16px] border border-white/60 bg-white/40 p-3">
                {/* Avatar */}
                <div className="size-11 rounded-full shrink-0 overflow-hidden bg-gradient-to-br from-amber-200 to-sky-200">
                    {leader.avatar?.url ? (
                        <img
                            src={leader.avatar.url}
                            alt={leader.name}
                            className="size-full object-cover"
                        />
                    ) : (
                        <div className="flex size-full items-center justify-center font-center font-mediun text-slate-700">
                            {leader.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-slate-800">
                            {leader.name}
                        </span>

                        {isLeader && (
                            <span className="bg-sky-100/60 shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-sky-600">
                                You
                            </span>
                        )}
                    </div>

                    <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-1">
                        <span>@{leader.username} </span>
                        <span>•</span>
                        <span className="uppercase text-[9px] tracking-wider">
                            Leader
                        </span>
                    </p>
                </div>
            </div>
            {/* Actions */}

            {isLeader && (
                <button
                    onClick={onTransfer}
                    type="button"
                    className="mt-3 flex gap-2 items-center justify-center w-full border border-slate-100/30 bg-white/40 text-xs rounded-[13px] py-3 !font-medium text-slate-500 transition duration-300 hover:bg-white/70 hover:text-slate-700 shadow-xs"
                >
                    Transfer ownership
                    <SendHorizontal size="12" />
                </button>
            )}
        </div>
    );
}
