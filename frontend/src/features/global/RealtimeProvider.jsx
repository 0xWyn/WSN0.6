import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useCurrentUser } from "../auth/hooks/useCurrentUser";
import { useClan } from "../clans/context/ClanProvider";
import { upsertClans } from "../clans/helpers/updateClanEntities";
import { upsertNotifications } from "../notification/helpers/updateNotificationsEntity";
import { useSocket } from "../socket/SocketProvider";
import { useEntities, useSetEntities } from "./EntityProvider";
import { useNotification } from "../notification/context/NotificationProvider";

const RealtimeContext = createContext(null);

export const RealtimeProvider = ({ children }) => {
    const { socket } = useSocket();
    const auth = useCurrentUser();
    const { setEntities, setMyClanIds } = useSetEntities();
    const { activeClan, setActiveClan } = useClan();
    const { entities, myClanIds, myClans } = useEntities();
    const [presenceById, setPresenceById] = useState({});

    const { setUnread } = useNotification();

    const myClanIdsRef = useRef(myClanIds);
    const activeClanRef = useRef(activeClan);

    useEffect(() => {
        myClanIdsRef.current = myClanIds;
    }, [myClanIds]);

    useEffect(() => {
        activeClanRef.current = activeClan;
    }, [activeClan]);

    useEffect(() => {
        if (!socket) return;

        console.log("USING REALTIME");
        // Request initial presence data
        socket.emit("get_online_users");

        const handlePresence = ({ userId, isOnline }) => {
            setPresenceById((prev) => ({ ...prev, [userId]: isOnline }));
        };

        // Handle initial online users list
        const handleOnlineUsers = (onlineUserIds) => {
            const presence = {};
            onlineUserIds.forEach((userId) => {
                presence[userId] = true;
            });
            setPresenceById(presence);
        };

        const handleApprovedRequest = (clan) => {
            console.log("Handling approved request for", auth.username);
            setEntities((prev) => upsertClans([clan], prev));
            setMyClanIds((prev) => [...new Set([...prev, clan._id])]);
        };

        const handleRevokedMembership = (clan) => {
            setEntities((prev) => upsertClans([clan], prev));
            setMyClanIds((prev) => prev.filter((id) => id !== clan._id));
        };

        const handleNotification = (notification) => {
            setEntities((prev) => upsertNotifications([notification], prev));
            setUnread((prev) => {
                const map = [...prev];
                map.push(notification);
                return map;
            });
        };

        const handleNewClan = (clan) => {
            setEntities((prev) => upsertClans([clan], prev));
        };

        const handleClanUpdate = (clan) => {
            console.log("Handling updated clan");
            setEntities((prev) => upsertClans([clan], prev));
        };

        const handleDeletedClan = (clan) => {
            console.log("Handling deleted clan");

            const myClanIds = myClanIdsRef.current;
            const activeClan = activeClanRef.current;

            if (!myClanIds.includes(clan._id)) return;

            setMyClanIds((prev) => prev.filter((id) => id !== clan._id));
            setEntities((prev) => {
                const next = { ...prev };

                delete next.clans?.[clan._id];

                return next;
            });

            if (activeClan._id === clan._id) {
                setActiveClan(null);
            }
        };

        socket.on("presence_update", handlePresence);
        socket.on("online_users_list", handleOnlineUsers);

        socket.on("new_clan", handleNewClan);
        socket.on("approved_request", handleApprovedRequest);
        socket.on("revoked_membership", handleRevokedMembership);
        socket.on("notification", handleNotification);
        socket.on("exited_clan", handleRevokedMembership);
        socket.on("updated_clan", handleClanUpdate);
        socket.on("deleted_clan", handleDeletedClan);

        return () => {
            socket.off("presence_update", handlePresence);
            socket.off("online_users_list", handleOnlineUsers);

            socket.off("new_clan", handleNewClan);
            socket.off("updated_clan", handleClanUpdate);
            socket.off("approved_request", handleApprovedRequest);
            socket.off("revoked_membership", handleRevokedMembership);
            socket.off("notification", handleNotification);
            socket.off("exited_clan", handleRevokedMembership);
            socket.off("deleted_clan", handleDeletedClan);
        };
    }, [socket]);

    return (
        <RealtimeContext.Provider value={{ presenceById }}>
            {children}
        </RealtimeContext.Provider>
    );
};

export const useRealtime = () => useContext(RealtimeContext);
