import { Outlet } from "react-router-dom";
import ClanCreationModal from "../features/clans/components/ClanCreationModal";
import { useClan } from "../features/clans/context/ClanProvider";
import SlickNav from "../features/navigation/components/SlickNav";

export default function Layout() {
    const { showClanModal } = useClan();

    return (
        <div className="relative flex md:flex-row flex-col w-screen h-screen items-stretch gap-2 bg-white overflow-hidden">
            {/* <div className="fixed bottom-0 text-4xl bg-black lg:h-full lg:w-20 w-full h-20 z-10">
                X
            </div> */}
            <SlickNav />
            <div className="relative min-w-[320px] w-full flex-1 overflow-y-auto">
                <Outlet />
            </div>
            {showClanModal && <ClanCreationModal />}
        </div>
    );
}
