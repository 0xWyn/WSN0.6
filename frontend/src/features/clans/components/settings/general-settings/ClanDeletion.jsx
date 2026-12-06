import CountdownClock from "../../../../../components/ui/CountdownClock";
import { useClan } from "../../../context/ClanProvider";
import { useClanSettings } from "../../../hooks/useClanSettings";

export default function ClanDeletion() {
    const { activeClan: clan } = useClan();

    if (!clan) return null;

    const { handleScheduleClanDeletion, handleCancelClanDeletion } =
        useClanSettings(clan._id);
    const scheduled = Boolean(clan.deletionScheduledAt);

    return (
        <div className="rounded-[20px] border border-rose-200/70 bg-rose-50/20 p-4 backdrop-blur-2xl">
            <div>
                <h3 className="text-sm font-medium text-rose-700">
                    Delete clan
                </h3>

                <p className="mt-1 text-sm leading-5 text-rose-600/60">
                    {scheduled
                        ? "Your clan will be permanently deleted in"
                        : "Deleting your clan starts a 30-day deletion period."}
                </p>
            </div>

            {scheduled && <CountdownClock date={clan.deletionScheduledAt} />}
            <button
                type="button"
                onClick={
                    scheduled
                        ? handleCancelClanDeletion
                        : handleScheduleClanDeletion
                }
                className={`mt-4 w-full flex items-center justify-center px-4 rounded-[13px] py-3 text-xs transition-all duration-200 active:scale-[0.99] font-medium transition ${
                    scheduled
                        ? "border border-amber-300/70 bg-amber-200/50 text-amber-900 hover:bg-amber-200/80 hover:border-amber-400/70"
                        : "border border-rose-300/70 bg-rose-200/60 text-rose-900 hover:bg-rose-200/90 hover:bg-rose-400/70 hover:text-rose-950"
                }`}
            >
                {scheduled
                    ? "Cancel scheduled deletion"
                    : "Schedule clan deletion"}
            </button>
        </div>
    );
}
