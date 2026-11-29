export const CLAN_ROLES = {
    LEADER: "owner",
    ELDER: "moderator",
    MEMBER: "member",
};

export function getClanRole(clan) {
    return clan.role;
}
