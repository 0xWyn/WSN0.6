import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useCurrentUser } from "../auth/hooks/useCurrentUser";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
    const [socket, setSocket] = useState(null);
    const socketRef = useRef(null);

    const user = useCurrentUser();
    const userId = user?._id;

    useEffect(() => {
        if (!userId) {
            socketRef.current?.disconnect();
            socketRef.current = null;
            setSocket(null);
            return;
        }

        // Prevent duplicate socket connections
        if (socketRef.current) {
            return;
        }

        // Create socket connection with better configuration
        const newSocket = io(`${import.meta.env.VITE_API_URL}`, {
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 5,
            transports: ["websocket", "polling"],
            withCredentials: true,
        });

        socketRef.current = newSocket;
        setSocket(newSocket);

        const handleConnectError = (error) => {
            console.error("Socket connection error:", error);
        };

        const handleDisconnect = (reason) => {
            console.warn("Socket disconnected:", reason);
        };

        newSocket.on("connect_error", handleConnectError);
        newSocket.on("disconnect", handleDisconnect);

        // Cleanup function
        return () => {
            newSocket.off("connect_error", handleConnectError);
            newSocket.off("disconnect", handleDisconnect);

            if (socketRef.current === newSocket) {
                newSocket.disconnect();
                setSocket.current = null;
                setSocket(null);
            }
        };
    }, [userId]);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
}

export const useSocket = () => useContext(SocketContext);
