import StandardModal from "../../../components/ui/StandardModal";
import { useClan } from "../context/ClanProvider";

export default function StatusWarning({ onExit }) {
    const { activeClan: clan } = useClan();
    console.log("Showing");

    return (
        <StandardModal>
            <div className="p-4">
                <div className="flex justify-between">
                    <div className="flex gap-1">
                        <span>⛓️‍💥</span>
                        <h1 className="text-lg font-bold">Oops!</h1>
                    </div>

                    <button onClick={onExit}>X</button>
                </div>

                <div className="py-4 px-5 border border-slate-400 rounded-xl bg-slate-800/10 mt-2">
                    <p>
                        {clan.name} has been deactivated and will be deleted
                        soon.
                    </p>
                    <p>You cannot add to this clan.</p>
                </div>
            </div>
        </StandardModal>
    );
}
