import API from "../../../utils/axiosInterceptor";

// User
export const getMyClans = () => API.get(`/clans`);

export const getClanById = (clanId) => API.get(`/clans/${clanId}`);

export const createClan = (clan) => API.post("/clans", clan);

export const editClan = (clanId, body) =>
    API.patch(`/clans/${clanId}/edit`, body);

export const joinClan = (clanId) => API.put(`/clans/${clanId}`);

export const leaveClan = (clanId) => API.delete(`/clans/${clanId}/membership`);

export const cancelRequest = (clanId) => API.delete(`/clans/${clanId}/request`);

// Management (Moderator Tier)

export const getClanRequests = (clanId) =>
    API.get(`/clans/${clanId}/joinrequests`);

export const acceptJoinRequest = (reqId) => API.put(`/clans/request/${reqId}`);

export const rejectRequest = (clanId, reqId) =>
    API.delete(`/clans/${clanId}/request/${reqId}`);

export const getMembers = (clanId, page = 1) =>
    API.get(`/clans/${clanId}/members?page=${page}&limit=20`);

// Management (Founder Tier)

export const promoteMember = (clanId, membershipId) =>
    API.patch(`clans/${clanId}/members/${membershipId}/promote`);

export const demoteMember = (clanId, membershipId) =>
    API.patch(`clans/${clanId}/members/${membershipId}/demote`);

export const kickMember = (membershipId) =>
    API.delete(`clans/membership/${membershipId}`);

export const banMember = (clanId, membershipId) =>
    API.put(`clans/${clanId}/ban/${membershipId}`);

export const putDelete = (clanId) =>
    API.put(`clans/${clanId}/scheduleDeletion`);
export const cancelDelete = (clanId) =>
    API.delete(`clans/${clanId}/cancelDeletion`);

export const requestOwnershipTransfer = (clanId, userId) =>
    API.patch(`clans/${clanId}/transfer/${userId}`);

export const getClanElders = (clanId) => API.get(`clans/${clanId}/elders`);

export const getTransferRequest = (clanId) =>
    API.get(`clans/${clanId}/transferRequest`);

export const acceptOwnershipTransferRequest = (reqId) =>
    API.patch(`clans/transfer/${reqId}`);

export const rejvokeOwnershipTransferRequest = (reqId) =>
    API.delete(`clans/transfer/${reqId}`);
