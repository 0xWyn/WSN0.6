export default function AmbientBackground() {
    return (
        <div className="pointer-events-none fixed z-0 inset-0 overflow-hidden">
            <div className="absolute left-80 lg:right-1/3 top-0 size-[26rem] lg:size-[40rem] rounded-full bg-amber-200/10 blur-3xl" />
            <div className="absolute bottom-0 right-0 size-[32rem] rounded-full bg-sky-100/30 blur-3xl" />
        </div>
    );
}
