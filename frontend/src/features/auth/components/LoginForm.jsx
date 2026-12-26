import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider.jsx";
import { useCurrentUser } from "../hooks/useCurrentUser.js";

import { EyeClosed } from "../../../components/icons/eye-closed.jsx";
import { Eye } from "../../../components/icons/eye.jsx";
export default function LoginForm() {
    const { login, loadingAuth, setError } = useAuth();
    const user = useCurrentUser();
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (user) navigate("/");
    }, [user]);

    const [credentials, setCredentials] = useState({
        identifier: "",
        password: "",
    });

    const handleInput = (e) => {
        const { name, value } = e.target;
        setCredentials((credentials) => ({ ...credentials, [name]: value }));
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!credentials.identifier.trim() || !credentials.password.trim()) {
            return alert("All fields are required");
        }
        try {
            setError(null);

            await login(credentials);
            setCredentials({
                identifier: "",
                password: "",
            });
        } catch (error) {
            setError(error.response);
        }
    };

    return (
        <div className="flex flex-col items-center p-2">
            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 shadow-[0_10px_30px_rgba(120,80,40,0.08)] pb-10 pt-10 px-16 rounded-[24px] bg-white/30 backdrop-blur-xl border-white/70 w-md"
            >
                <label
                    htmlFor="identifier "
                    className="flex flex-col font-medium gap-1"
                >
                    <span className="text-lg">Username or Email:</span>
                    <input
                        type="text"
                        id="identifier"
                        name="identifier"
                        value={credentials.identifier}
                        onChange={handleInput}
                        className="rounded-xl w-full p-3 border border-slate-600 focus:outline font-normal !text-md"
                        placeholder="Enter your username / email"
                    />
                </label>
                <label
                    htmlFor="passowrd"
                    className="flex flex-col mt-2 gap-1 font-medium"
                >
                    <span className="text-lg text-slate-800">Password:</span>
                    <div className="flex justify-between items-center rounded-xl w-full p-3 border border-slate-600 font-normal focus-within:outline">
                        <input
                            type={showPassword ? "text" : "password"}
                            id="password"
                            name="password"
                            value={credentials.password}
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
                    Sign in
                    {loadingAuth && (
                        <div className="border-2 size-4 border-white border-l-transparent rounded-full animate-spin" />
                    )}
                </button>
            </form>

            <div className="flex gap-2 items-end mt-12">
                <p className="">Don't have an account?</p>
                <Link to="/auth/sign-up">
                    <span className=" font-medium hover:text-sky-600 active:text-sky-800 transition-all duration-300">
                        Sign up
                    </span>
                </Link>
            </div>
        </div>
    );
}
