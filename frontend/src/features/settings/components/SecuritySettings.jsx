import { useState } from "react";
import { useCurrentUser } from "../../auth/hooks/useCurrentUser";
import { Eye } from "../../../components/icons/eye";
import { EyeClosed } from "../../../components/icons/eye-closed";
import { Link, useNavigate } from "react-router-dom";
import BlockedUsersPage from "./BlockedUsersPage";

export default function SecuritySettings({ setEdits, edits }) {
    const user = useCurrentUser();

    const [form, setForm] = useState({
        oldPassword: "",
        newPassword: "",
        privacy: user.isPrivate ? "private" : "public",
    });

    const [showPasswords, setShowPasswords] = useState({
        oldPassword: false,
        newPassword: false,
    });

    const [showBlockedUsers, setShowBlockedUsers] = useState(false);

    const passwords = {
        oldPassword: {
            title: "Old Password",
            placeholder: "*********",
        },
        newPassword: {
            title: "New Password",
            placeholder: "",
        },
    };

    const handleChange = (name, value) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setEdits((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <div className="flex-1 h-full mt-4">
            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                {/* Password */}
                <div className="border border-white bg-white/20 backdrop-blur-xl rounded-[20px] p-4">
                    <div className="mb-5">
                        <h3 className="text-base font-semibold text-slate-800">
                            Password & Security
                        </h3>

                        <p className="text-xs text-slate-500 mt-1">
                            Keep your account secure by updating your password
                            regularly.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {Object.entries(passwords).map(([key, field]) => (
                            <div
                                key={key}
                                className="rounded-[16px] border border-white/80 bg-white/65 p-3 transition-all duration-200 hover:bg-white/85"
                            >
                                <label htmlFor={key} className="block">
                                    <span className="block text-sm font-medium text-slate-800">
                                        {field.title}
                                    </span>

                                    <div className="mt-2 flex items-center rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 transition-all duration-200 focus-within:border-sky-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-sky-100">
                                        <input
                                            type={
                                                showPasswords[key]
                                                    ? "text"
                                                    : "password"
                                            }
                                            name={key}
                                            value={form[key]}
                                            id={key}
                                            placeholder={field.placeholder}
                                            onChange={(e) =>
                                                handleChange(
                                                    e.target.name,
                                                    e.target.value
                                                )
                                            }
                                            autoComplete={
                                                key === "oldPassword"
                                                    ? "current-password"
                                                    : "new-password"
                                            }
                                            className="w-full bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPasswords((prev) => ({
                                                    ...prev,
                                                    [key]: !prev[key],
                                                }))
                                            }
                                            aria-label={
                                                showPasswords[key]
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                            className="ml-2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                                        >
                                            {showPasswords[key] ? (
                                                <EyeClosed size={16} />
                                            ) : (
                                                <Eye size={16} />
                                            )}
                                        </button>
                                    </div>
                                </label>
                            </div>
                        ))}
                    </div>
                </div>

                <PrivacySettings form={form} handleChange={handleChange} />
                <BlockedUsers />
            </form>
        </div>
    );
}

const PrivacySettings = ({ form, handleChange }) => {
    return (
        <div className="border border-white bg-white/20 backdrop-blur-xl rounded-[20px] p-4">
            <h3 className="capitalize font-medium text-slate-800 text-sm">
                Privacy
            </h3>

            <div className="mt-2 border border-slate-200/70 bg-white/80 rounded-[16px] px-4 py-4 backdrop-blur-xl flex items-center justify-between gap-4">
                <div>
                    <h3 className="text-sm font-medium text-slate-800">
                        Account Visibility
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                        Control who can access your public profile.
                    </p>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/80 border border-slate-200/60 shrink-0">
                    {[
                        { name: "Public", value: "public" },
                        { name: "Private", value: "private" },
                    ].map(({ name, value }) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => handleChange("privacy", value)}
                            className={`px-4 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
                                form.privacy === value
                                    ? "bg-white text-slate-800 shadow-sm"
                                    : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

const BlockedUsers = () => {
    const navigate = useNavigate();

    return (
        <div className="border border-white bg-white/20 backdrop-blur-xl rounded-[20px] p-4">
            <span className="capitalize text-nowrap text-sm font-medium transition-all duration-200">
                Blocked Accounts
            </span>

            <div className="flex justify-between items-center">
                <p className="text-xs text-slate-500 mt-1">
                    Manage accounts you've blocked.
                </p>
                <button
                    type="button"
                    onClick={() => navigate("/settings/blocked-accounts")}
                    className="rounded-full px-4 py-2 bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                    Manage
                    <span className="ml-2">→</span>
                </button>
            </div>
        </div>
    );
};
