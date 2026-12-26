export default function Text({ text }) {
    return (
        <p className={`text-[11px] md:text-[12px] leading-6 text-slate-700`}>
            {text}
        </p>
    );
}
