import { useClan } from "../context/ClanProvider";
import { useClanAccess } from "./useClanAccess";
import { useClanManagementLogic } from "./useClanManagementLogic";

export const useModMenu = (member) => {
    const { activeClan } = useClan();
    const { handlePromotion, handleDemotion, handleKick, handleExile } =
        useClanManagementLogic(member._id);

    const { isAuthority, isLeader } = useClanAccess(activeClan);

    const { role } = member;

    const actions = {
        role: {
            title: "role",
            permission: isLeader,
        },
        moderation: {
            title: "moderation",
            permission: isAuthority,
        },
        membership: {
            title: "membership",
            permission: isLeader,
        },
    };

    const menuItems = {
        role: {
            promote: {
                title: "Promote to Elder",
                visible: role === "member",
                onClick: handlePromotion,
            },
            demote: {
                title: "Revoke authority",
                visible: role === "elder",
                onClick: handleDemotion,
            },
        },
        moderation: {
            warn: {
                title: "Warn",
                visible: true,
                onClick: () => console.log("Warning member"),
            },
            suspend: {
                title: "Suspend",
                visible: true,
                onClick: () => console.log("Suspending member"),
            },
        },
        membership: {
            kick: {
                title: "Remove from clan",
                visible: true,
                onClick: handleKick,
            },
            exile: {
                title: "Exile from clan",
                visible: true,
                destructive: true,
                onClick: handleExile,
            },
        },
    };

    return { actions, menuItems };
};
