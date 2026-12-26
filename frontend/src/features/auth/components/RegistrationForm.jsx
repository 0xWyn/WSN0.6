import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import { Eye } from "../../../components/icons/eye";
import { EyeClosed } from "../../../components/icons/eye-closed";

export default function RegistrationForm() {
    const navigate = useNavigate();
    const { register, loadingAuth, setError } = useAuth();

    const [form, setForm] = useState({
        name: "",
        username: "",
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleInput = (e) => {
        const { name, value } = e.target;
        setForm((credentials) => ({ ...credentials, [name]: value }));
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !form.name.trim() ||
            !form.password.trim() ||
            !form.username.trim() ||
            !form.email.trim()
        ) {
            return alert("All fields are required");
        }

        const credentials = {
            name: form.name,
            username: form.username.toLowerCase(),
            email: form.email.toLowerCase(),
            password: form.password,
        };

        const status = await register(credentials);
        if (status === 200) {
            setForm({
                name: "",
                username: "",
                email: "",
                password: "",
            });

            navigate("/");
        }
    };

    return (
        <div className="flex flex-col items-center p-2">
            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 shadow-[0_10px_30px_rgba(120,80,40,0.08)] pb-10 pt-10 px-16 rounded-[24px] bg-white/30 backdrop-blur-xl border-white/70 w-md"
            >
                <label htmlFor="name" className="flex flex-col gap-1">
                    <span className="font-medium text-lg">Name:</span>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={form.name}
                        onChange={handleInput}
                        className="rounded-xl w-full p-3 border border-slate-600 focus:outline font-normal !text-md"
                        placeholder="John Doe"
                    />
                </label>
                <label htmlFor="username" className="flex flex-col gap-1">
                    <span className="font-medium text-lg">Username:</span>
                    <input
                        type="text"
                        id="username"
                        name="username"
                        value={form.username}
                        onChange={handleInput}
                        className="rounded-xl w-full p-3 border border-slate-600 focus:outline font-normal !text-md"
                        placeholder="john_doe11"
                    />
                </label>
                <label htmlFor="email" className="flex flex-col gap-1">
                    <span className="font-medium text-lg">Email: </span>
                    <input
                        type="text"
                        id="email"
                        name="email"
                        value={form.email}
                        onChange={handleInput}
                        className="rounded-xl w-full p-3 border border-slate-600 focus:outline font-normal !text-md"
                        placeholder="johndoe@example.com"
                    />
                </label>
                <label htmlFor="passowrd" className="flex flex-col gap-1">
                    <span className="font-medium text-lg">Password:</span>
                    <div className="flex justify-between items-center rounded-xl w-full p-3 border border-slate-600 font-normal focus-within:outline">
                        <input
                            type={showPassword ? "text" : "password"}
                            id="password"
                            name="password"
                            value={form.password}
                            onChange={handleInput}
                            className="w-full outline-none bg-transparent"
                            placeholder="Enter your password"
                        />
                        <button
                            type="button"
                            className="button"
                            onClick={() => setShowPassword((s) => !s)}
                        >
                            {showPassword ? (
                                <EyeClosed size={16} />
                            ) : (
                                <Eye size={16} />
                            )}
                        </button>
                    </div>
                </label>

                <button className="text-white bg-slate-600 py-3 px-6 rounded-[12px] my-6 hover:bg-slate-700 transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2">
                    Sign up
                    {loadingAuth && (
                        <div className="border-2 size-4 border-white border-l-transparent rounded-full animate-spin" />
                    )}
                </button>
            </form>

            <div className="flex gap-2 items-end mt-12">
                <p className="">Already a user?</p>
                <Link to="/auth/login">
                    <span className="font-medium hover:text-sky-600 active:text-sky-800 transition-all duration-300">
                        Sign in
                    </span>
                </Link>
            </div>
        </div>
    );
}
