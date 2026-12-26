import { useCurrentUser } from "../../features/auth/hooks/useCurrentUser";
import { Fire } from "../icons/fire";

export default function TopBar() {
    const { avatar, username } = useCurrentUser();
    return (
        <div className="w-full bg-transparent flex justify-center items-center bg-white/60 py-2 relative">
            {avatar.url && (
                <div className="size-10 absolute rounded-full overflow-hidden z-10 left-10 top-3">
                    <img
                        src={avatar.url}
                        alt={username}
                        className="object-fit"
                    />
                </div>
            )}
            <div className="rounded-full p-1 flex flex-col items-center">
                <Fire size="5" />
            </div>
        </div>
    );
}
