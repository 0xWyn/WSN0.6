import { useEffect } from "react";
import { useSocket } from "../../socket/SocketProvider";
import { useSetEntities } from "../../global/EntityProvider";

export const useExploreSocket = () => {
    const { socket } = useSocket();
    const { setEntities } = useSetEntities();

    useEffect(() => {
        if (!socket) return;

        socket.emit("join_explore");

        const handleUpdatedClan = (clan) => {
            console.log("Handling updated clan: Explore");
            console.log(clan);
        };

        const handleNewClan = (clan) => {
            console.log("Handling new clan: Explore");
            console.log(clan);
        };

        const handleDeletedClan = (clanId) => {
            console.log("Handling deleted clan.");
            setEntities((prev) => {
                const next = { ...prev };

                delete next.clans?.[clanId];

                return next;
            });
        };

        socket.on("new_clan", handleNewClan);
        socket.on("updated_clan", handleUpdatedClan);
        socket.on("deleted_clan", handleDeletedClan);

        return () => {
            socket.off("new_clan", handleNewClan);
            socket.off("updated_clan", handleUpdatedClan);
            socket.off("deleted_clan", handleDeletedClan);

            socket.emit("leave_explore");
        };
    }, [socket]);
};
