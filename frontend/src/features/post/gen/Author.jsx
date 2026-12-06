import { Link } from "react-router-dom";
import { formatDate } from "../../../utils/formatDate.js";

export default function Author({ post, type, format = "feed" }) {
    const author = post?.author;

    return (
        <div
            className={`flex leading-tight] ${type === "comment" ? "flex items-center gap-1" : "flex-col items-start space-y-1"}`}
        >
            <Link
                to={`/user/${author?._id}`}
                onClick={(e) => e.stopPropagation()}
            >
                <p
                    className={`text-slate-700/50 text-sm tracking-tight flex flex-col ${format === "focus" ? "" : "sm:flex-row sm:gap-1 mb-1"}`}
                >
                    <span className="font-semibold text-slate-700 truncate">
                        {author.name}
                    </span>
                    @{author.username}
                </p>
            </Link>

            {/* {type === "comment" && <span className="text-slate-400">•</span>} */}

            {format !== "focus" && type !== "comment" && (
                <p className="text-xs text-slate-700/40 truncate">
                    {formatDate(post?.createdAt)}
                </p>
            )}
        </div>
    );
}
