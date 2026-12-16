import XMark from "../icons/x-mark";

export default function ErrorPopup({ error, clearError }) {
    return (
        <div
            role="alert"
            className="animate-error-pop fixed z-[100] bottom-10 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md"
        >
            <div className="relative flex gap-4 p-5 px-7 rounded-2xl border border-rose-700/60 bg-[var(--error-surface)] shadow-[0_12px_40px_rgba(80,35,44,0.1)]">
                {/* Error indicator */}
                <div className="shrink-0 size-10 rounded-xl bg-[var(--error-light)] flex items-center justify-center">
                    <span className="text-[var(--error)] font-bold text-lg">
                        !
                    </span>
                </div>

                {/* Error content */}
                <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center gap-2 mb-1">
                        <h1 className="font-semibold text-[var(--error-dark)]">
                            Something went wrong
                        </h1>

                        {/* {error?.status && (
                            <span className="text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-full bg-[var(--error-light)] text-[var(--error-muted)]">
                                {error.status}
                            </span>
                        )} */}
                    </div>

                    <p className="text-sm text-[var(--error-muted)] leading-relaxed">
                        {error?.data?.msg ||
                            "An unexpected error occurred. Please try again."}
                    </p>
                </div>

                {/* Close button */}
                <button
                    onClick={clearError}
                    aria-label="Dismiss error"
                    className="shrink-0 size-6 border rounded-full p-0.5 flex items-center justify-center text-[var(--error-muted)] hover:bg-[var(--error-light)] hover:text-[var(--error-dark)] transition-all duration-200"
                >
                    <XMark />
                </button>
            </div>
        </div>
    );
}
