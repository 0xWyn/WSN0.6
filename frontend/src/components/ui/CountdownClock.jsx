import { useEffect, useState } from "react";

export default function CountdownClock({ date }) {
    const [remainingTime, setRemainingTime] = useState(0);

    useEffect(() => {
        const updateCountDown = () => {
            setRemainingTime(
                new Date(date).getTime() + 30 * 24 * 60 * 60 * 1000 - Date.now()
            );
        };

        updateCountDown();

        const interval = setInterval(updateCountDown, 1000);

        return () => clearInterval(interval);
    }, [date]);

    const days = Math.max(0, Math.floor(remainingTime / 86400000));
    const hours = Math.max(0, Math.floor((remainingTime % 86400000) / 3600000));
    const minutes = Math.max(0, Math.floor((remainingTime % 3600000) / 60000));
    const seconds = Math.max(0, Math.floor((remainingTime % 60000) / 1000));

    return (
        <div className="text-center text-lg font-medium m-4 text-rose-700">
            {String(days).padStart(2, "0")}d : {String(hours).padStart(2, "0")}h
            : {String(minutes).padStart(2, "0")}m :{" "}
            {String(seconds).padStart(2, "0")}s
        </div>
    );
}
