import { Houses } from "./houses";

export const ClanActivity = ({ size = "18", status }) => {
    return (
        <div className="relative rounded-full">
            <span
                className={`absolute size-2 rounded-full -top-1 -right-1 ${status === "active" ? "bg-green-500" : "bg-amber-500"}`}
            />
            <Houses size={size} />
        </div>
    );
};
