
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, User, Mail, Lock, Phone } from "lucide-react";
import api from "../services/api.js";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        phone: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (form.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (form.phone && !/^[0-9]{10}$/.test(form.phone)) {
            setError("Phone number must contain exactly 10 digits.");
            return;
        }

        setLoading(true);

        try {
            const payload = { ...form };

            if (!payload.phone) {
                delete payload.phone;
            }

            await api.post("/auth/register", payload);

            navigate("/login");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please check your details."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-10">

            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

                <Link to="/" className="mb-6 flex items-center justify-center gap-2">
                    <div className="rounded-xl bg-blue-600 p-3 text-white">
                        <BookOpen size={25} />
                    </div>
                    <span className="text-xl font-bold">
            Digital<span className="text-blue-600">Library</span>
          </span>
                </Link>

                <h1 className="text-center text-3xl font-bold">
                    Create Account
                </h1>

                <p className="mt-2 text-center text-slate-500">
                    Join our digital library today
                </p>

                {error && (
                    <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-7 space-y-4">

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Full Name
                        </label>
                        <div className="flex items-center gap-3 rounded-xl border px-4">
                            <User className="text-slate-400" size={19} />
                            <input
                                name="fullName"
                                value={form.fullName}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                className="w-full py-3 outline-none"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Email Address
                        </label>
                        <div className="flex items-center gap-3 rounded-xl border px-4">
                            <Mail className="text-slate-400" size={19} />
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                className="w-full py-3 outline-none"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Phone Number
                        </label>
                        <div className="flex items-center gap-3 rounded-xl border px-4">
                            <Phone className="text-slate-400" size={19} />
                            <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="10-digit phone number"
                                maxLength={10}
                                className="w-full py-3 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Password
                        </label>
                        <div className="flex items-center gap-3 rounded-xl border px-4">
                            <Lock className="text-slate-400" size={19} />
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Minimum 8 characters"
                                className="w-full py-3 outline-none"
                                minLength={8}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold text-blue-600">
                        Login
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;
