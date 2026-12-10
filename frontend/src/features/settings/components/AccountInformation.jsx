import { useState } from "react";
import { useCurrentUser } from "../../auth/hooks/useCurrentUser";

export default function AccountInformation({ setEdits }) {
    const user = useCurrentUser();

    const [form, setForm] = useState({
        name: user?.name ?? "",
        email: user?.email ?? "",
        dateOfBirth: user?.dateOfBirth
            ? new Date(user.dateOfBirth).toISOString().slice(0, 10)
            : "",
    });

    const list = {
        name: {
            title: "Full name",
            description: "The name people will see on your profile.",
            placeholder: "Enter your name",
            type: "text",
        },
        email: {
            title: "Email address",
            description: "Your email address for account communication.",
            placeholder: "Enter your email",
            type: "email",
        },
        dateOfBirth: {
            title: "Birthday",
            description: "Your date of birth.",
            placeholder: "",
            type: "date",
        },
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({ ...prev, [name]: value }));
        setEdits((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <div className="flex-1 h-full overflow-y-auto mt-4 border border-white bg-white/20 backdrop-blur-xl rounded-[20px] p-4">
            <div className="mb-5 px-1">
                <h3 className="text-base font-semibold text-slate-800">
                    Personal information
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                    Manage the personal details associated with your account.
                </p>
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
                {Object.entries(form).map(([key, value]) => {
                    const field = list[key];

                    return (
                        <div
                            key={key}
                            className="rounded-[16px] border border-white/80 bg-white/65 p-3 transition-all duration-200 hover:bg-white/85"
                        >
                            <label htmlFor={key} className="block">
                                <span className="block text-sm font-medium text-slate-800">
                                    {field.title}
                                </span>

                                <span className="block mt-0.5 text-xs text-slate-500">
                                    {field.description}
                                </span>

                                <input
                                    id={key}
                                    name={key}
                                    value={value}
                                    onChange={handleChange}
                                    type={field.type}
                                    placeholder={field.placeholder}
                                    className="mt-3 w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-3 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-sky-300 focus:bg-white focus:ring-2 focus:ring-sky-100"
                                />
                            </label>
                        </div>
                    );
                })}
            </form>
        </div>
    );
}
