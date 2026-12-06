import { useEffect } from "react";
import { useSocket } from "../../socket/SocketProvider";
import { useClanManagement } from "../context/ClanManagementProvider";
import { upsertMembers } from "../helpers/upsertMembers";
import { upsertClans } from "../helpers/updateClanEntities";
import { useSetEntities } from "../../global/EntityProvider";

export const useClanSocket = (clanId) => {
    const { socket } = useSocket();
    const { setRequests, setMembers } = useClanManagement();
    const { setEntities } = useSetEntities();

    useEffect(() => {
        if (!socket || !clanId) {
            console.log("Not joining clan:", {
                noSocket: !socket,
                noClanId: !clanId,
            });
            return;
        }
        console.log("Using clan socket", clanId);
        socket.emit("join_clan", clanId);

        // Admin
        const handleDeletedRequest = (req) => {
            console.log("handling deleted requst");
            console.log(req);
            setRequests((prev) => prev.filter((preq) => preq._id !== req._id));
        };

        const handleNewRequest = (req) => {
            console.log("Handling new request");
            setRequests((prev) => ({ ...prev, [req._id]: req }));
        };

        const handleRemovedMember = (membership) => {
            console.log("Handling removed member");

            const { _id } = membership;
            setMembers((prev) => {
                const map = { ...prev };
                delete map[_id];
                return map;
            });
        };

        const handleNewMember = (membership) => {
            console.log("handling new member: line 36, useClanSocket");
            setMembers((prev) => upsertMembers([membership], prev));
        };

        const handleUpdatedClan = (clan) => {
            console.log("handling updated clan");
            // setEntities((prev) => upsertClans([clan], prev));
        };

        const handleRandom = (text) => {
            console.log(text);
        };

        // Admin
        socket.on("random", handleRandom);

        socket.on("deleted_request", handleDeletedRequest);
        socket.on("kicked_member", handleRemovedMember);
        socket.on("new_member", handleNewMember);
        socket.on("new_request", handleNewRequest);
        socket.on("exited_member", handleRemovedMember);
        socket.on("updated_clan", handleUpdatedClan);
        return () => {
            socket.off("random", handleRandom);

            socket.off("deleted_request", handleDeletedRequest);
            socket.off("kicked_member", handleRemovedMember);
            socket.off("new_member", handleNewMember);
            socket.off("new_request", handleNewRequest);
            socket.off("exited_member", handleRemovedMember);
            socket.off("updated_clan", handleUpdatedClan);

            socket.emit("leave_clan", clanId);
        };
    }, [socket, clanId, setMembers, setRequests]);
};
