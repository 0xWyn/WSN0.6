import { useEffect, useState } from "react";
import { useClan } from "../../context/ClanProvider";
import { useClanAccess } from "../../hooks/useClanAccess";
import ClanAccess from "./general-settings/ClanAccess";
import ClanDeletion from "./general-settings/ClanDeletion";
import ClanDomain from "./general-settings/ClanDomain";
import ClanJoinRequests from "./general-settings/ClanJoinRequests";
import ClanOwnership from "./general-settings/ClanOwnership";
import ClanProfile from "./general-settings/ClanProfile";
import ClanStatus from "./general-settings/ClanStatus";
import ClanTags from "./general-settings/ClanTags";
import { useClanActions } from "../../hooks/useClanActions";
import TransferScreen from "./general-settings/TransferScreen";
import TransferWarningModal from "./general-settings/TransferWarningModal";

export default function General() {
    const { activeClan: clan, loadingClans } = useClan();
    if (!clan) return;
    const { isLeader, isAuthority } = useClanAccess(clan);

    const { handleEditClan } = useClanActions(clan?._id);

    const [form, setForm] = useState({});
    const [abort, setAbort] = useState(false);

    const [showTransferWarning, setShowTransferWarning] = useState(false);
    const [showTransferScreen, setShowTransferScreen] = useState(false);

    if (loadingClans.activeClan) return <div>Loading...</div>;

    const isPrivate = clan.access === "private";

    const buttons = [
        { name: "save", title: "Save Changes" },
        { name: "cancel", title: "Cancel" },
    ];
    const isEditing = Object.values(form)?.length > 0;
    const permitted = {
        "clan discoverability": isAuthority,
        "ownership & leadership": isAuthority,
        "danger zone": isLeader,
    };

    const sections = {
        "clan discoverability": ["access", "join requests", "domain", "tags"],
        "ownership & leadership": ["ownership"],
        "danger zone": ["status", "deletion"],
    };

    const permitPath = {
        avatar: true,
        banner: true,
        name: true,
        description: true,
        domain: true,
        tags: true,
        access: true,
        "join requests": isPrivate,
        ownership: true,
        status: true,
        deletion: true,
    };

    const components = {
        avatar: null,
        banner: null,
        name: null,
        description: null,
        domain: ClanDomain,
        tags: ClanTags,
        access: ClanAccess,
        "join requests": ClanJoinRequests,
        ownership: ClanOwnership,
        status: ClanStatus,
        deletion: ClanDeletion,
    };

    // Add save button

    const updateClanState = (field, update) => {
        setAbort(false);
        setForm((prev) => ({ ...(prev || {}), [field]: update }));
    };
    // Work on this next
    const handleSubmit = async () => {
        const hasLength = Object.values(form).length > 0;
        const isChanged = Object.entries(form).some(
            ([key, value]) => clan[key] !== value
        );

        if (!hasLength || !isChanged) return;

        const res = await handleEditClan(form);

        console.log(res.data);
        setAbort(true);
        setForm({});
    };

    const handleCancel = () => {
        setAbort(true);
        setForm({});
    };

    const onBack = () => {
        setShowTransferScreen(false);
        setShowTransferWarning(true);
    };

    return (
        <>
            {showTransferScreen && (
                <TransferScreen
                    onCancel={() => setShowTransferScreen(false)}
                    onBack={onBack}
                />
            )}
            {showTransferWarning && (
                <TransferWarningModal
                    onCancel={() => setShowTransferWarning(false)}
                    onAccept={() => {
                        setShowTransferWarning(false);
                        setShowTransferScreen(true);
                    }}
                />
            )}

            <div className="flex flex-col gap-6 overflow-y-auto h-full relative p-2">
                <ClanProfile
                    clan={clan}
                    onEdit={updateClanState}
                    abort={abort}
                />
                <div className="flex flex-col gap-3">
                    {Object.entries(sections).map(
                        ([key, value]) =>
                            permitted[key] && (
                                <div
                                    key={key}
                                    className="pb-7 border-b border-slate-200/60"
                                >
                                    <div className="mb-4">
                                        <h2 className="text-slate-500 text-xs uppercase tracking-[0.14em] font-medium">
                                            {key}
                                        </h2>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        {value.map((param) => {
                                            const Component = components[param];

                                            return permitPath[param] ? (
                                                <div key={param}>
                                                    {Component && (
                                                        <Component
                                                            onEdit={
                                                                updateClanState
                                                            }
                                                            abort={abort}
                                                            onTransfer={() =>
                                                                setShowTransferWarning(
                                                                    true
                                                                )
                                                            }
                                                        />
                                                    )}
                                                </div>
                                            ) : null;
                                        })}
                                    </div>
                                </div>
                            )
                    )}
                </div>

                {isEditing && (
                    <div className="flex sticky bottom-5 gap-3 justify-between w-full py-3 px-2 md:px-10 md:gap-10 bg-[#f8fafc]/90 backdrop-blur-sm shadow-[0px_8px_30px_rgba(60,80,82,0.08)] rounded-[20px]">
                        {buttons.map(({ name, title }) => (
                            <button
                                key={name}
                                onClick={
                                    name === "save"
                                        ? handleSubmit
                                        : handleCancel
                                }
                                className={`z-30 px-4 py-2 w-full flex justify-center backdrop-blur-3xl shadow-[0px_4px_20px_rgba(60,80,82,0.02)] text-sm text-slate-500 rounded-[14px] hover:text-slate-800 !font-medium transition-all duration-300 hover:shadow-[0px_5px_30px_rgba(90,120,92,0.05)] ${name === "save" ? "bg-amber-300/90 border text-amber-950 border-amber-400/10 shadow-[0px_4px_14px_rgba(217,119,6,0.15)] hover:bg-amber-300 hover:shadow-[0px_4px_14px_rgba(217,119,6,0.15)]" : "text-slate-700 border border-slate-300/10 bg-slate-200/80 hover:bg-slate-300/80 hover:text-slate-900"}`}
                            >
                                {title}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
