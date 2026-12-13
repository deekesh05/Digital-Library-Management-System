
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    BookOpen,
    Mail,
    Phone,
    MapPin,
    Send,
    ArrowLeft,
    CheckCircle,
    AlertCircle,
} from "lucide-react";
import api from "../services/api";

function Contact() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setLoading(true);
        setSuccess("");
        setError("");

        try {
            await api.post("/contact", {
                name: form.name.trim(),
                email: form.email.trim(),
                subject: form.subject.trim(),
                message: form.message.trim(),
            });

            setSuccess(
                "Your message has been submitted successfully. Our team will review your query."
            );

            setForm({
                name: "",
                email: "",
                subject: "",
                message: "",
            });
         } catch (err) {
        console.error("Contact API Error:", err.response || err);

        setError(
            err.response?.data?.message ||
            err.response?.data?.error ||
            `Request failed (${err.response?.status || "Network Error"}). Check backend.`
        );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* NAVBAR */}
            <nav className="border-b border-slate-800 bg-slate-950">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <BookOpen className="w-8 h-8 text-blue-400" />
                        <span className="text-xl font-bold">
                            Digital Library
                        </span>
                    </Link>

                    <Link
                        to="/"
                        className="flex items-center gap-2 text-slate-300 hover:text-white transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Home
                    </Link>
                </div>
            </nav>

            {/* PAGE HEADER */}
            <section className="max-w-7xl mx-auto px-6 pt-14 pb-10 text-center">
                <p className="text-blue-400 font-semibold text-sm mb-3">
                    WE ARE HERE TO HELP
                </p>

                <h1 className="text-4xl md:text-5xl font-extrabold">
                    Contact Us
                </h1>

                <p className="text-slate-400 mt-4 max-w-2xl mx-auto leading-relaxed">
                    Have a question, suggestion, or need assistance?
                    Send us a message and our library team will get back to you.
                </p>
            </section>

            {/* CONTACT CONTENT */}
            <section className="max-w-6xl mx-auto px-6 pb-20">
                <div className="grid lg:grid-cols-5 gap-8">

                    {/* CONTACT INFORMATION */}
                    <div className="lg:col-span-2 bg-gradient-to-br from-blue-700 to-indigo-800 rounded-2xl p-8">
                        <h2 className="text-2xl font-bold">
                            Get in Touch
                        </h2>

                        <p className="text-blue-100 mt-3 leading-relaxed">
                            We value your feedback. Contact us for
                            assistance with books, borrowing, reservations,
                            or your library account.
                        </p>

                        <div className="mt-10 space-y-7">

                            <div className="flex items-start gap-4">
                                <div className="bg-white/10 p-3 rounded-xl">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">Email</h3>
                                    <p className="text-blue-100 text-sm mt-1">
                                        Contact the library team through
                                        this form.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-white/10 p-3 rounded-xl">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">Support</h3>
                                    <p className="text-blue-100 text-sm mt-1">
                                        Submit your query and our team
                                        will review it.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-white/10 p-3 rounded-xl">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        Digital Library
                                    </h3>
                                    <p className="text-blue-100 text-sm mt-1">
                                        Your online reading space.
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* CONTACT FORM */}
                    <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-7 md:p-9">

                        <h2 className="text-2xl font-bold">
                            Send Us a Message
                        </h2>

                        <p className="text-slate-400 text-sm mt-2 mb-7">
                            Fill in the details below to submit your query.
                        </p>

                        {success && (
                            <div className="flex items-start gap-3 bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl mb-6">
                                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                <p className="text-sm">{success}</p>
                            </div>
                        )}

                        {error && (
                            <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
                                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                <p className="text-sm">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    maxLength={100}
                                    required
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email address"
                                    maxLength={150}
                                    required
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Subject
                                </label>

                                <input
                                    type="text"
                                    name="subject"
                                    value={form.subject}
                                    onChange={handleChange}
                                    placeholder="What is your query about?"
                                    maxLength={200}
                                    required
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Message
                                </label>

                                <textarea
                                    name="message"
                                    value={form.message}
                                    onChange={handleChange}
                                    placeholder="Write your message here..."
                                    rows={5}
                                    maxLength={2000}
                                    required
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition resize-y"
                                />

                                <p className="text-right text-xs text-slate-500 mt-1">
                                    {form.message.length}/2000
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed rounded-xl py-3 font-semibold transition"
                            >
                                {loading ? (
                                    "Submitting..."
                                ) : (
                                    <>
                                        Send Message
                                        <Send className="w-4 h-4" />
                                    </>
                                )}
                            </button>

                        </form>
                    </div>

                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-slate-800 py-7 text-center">
                <p className="text-slate-500 text-sm">
                    © {new Date().getFullYear()} Digital Library Management System.
                    All rights reserved.
                </p>
            </footer>

        </div>
    );
}

export default Contact;
