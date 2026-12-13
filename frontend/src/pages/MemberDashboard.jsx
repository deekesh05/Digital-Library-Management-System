
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    BookOpen,
    BookMarked,
    CalendarDays,
    Clock,
    UserCircle,
    Mail,
    Phone,
    LogOut,
    RotateCcw,
    XCircle,
    RefreshCw,
    Library,
    IndianRupee,
    CheckCircle,
    AlertCircle,
    History,
    Bookmark,
} from "lucide-react";
import api from "../services/api";

function MemberDashboard() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [borrowings, setBorrowings] = useState([]);
    const [reservations, setReservations] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(null);
    const [activeTab, setActiveTab] = useState("borrowings");

    // Format dates safely
    const formatDate = (date) => {
        if (!date) return "Not returned";

        const parsedDate = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(Number(amount) || 0);
    };

    // Fetch member dashboard data
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [profileResult, borrowingResult, reservationResult] =
                await Promise.allSettled([
                    api.get("/users/me"),
                    api.get("/borrowings/my"),
                    api.get("/reservations/my"),
                ]);

            if (profileResult.status === "fulfilled") {
                setProfile(profileResult.value.data);
            } else {
                throw profileResult.reason;
            }

            if (borrowingResult.status === "fulfilled") {
                setBorrowings(
                    Array.isArray(borrowingResult.value.data)
                        ? borrowingResult.value.data
                        : []
                );
            } else {
                throw borrowingResult.reason;
            }

            if (reservationResult.status === "fulfilled") {
                setReservations(
                    Array.isArray(reservationResult.value.data)
                        ? reservationResult.value.data
                        : []
                );
            } else {
                throw reservationResult.reason;
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                localStorage.removeItem("user");
                navigate("/login");
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchDashboardData();
    }, []);

    // Return borrowed book
    const handleReturnBook = async (borrowingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to return this book?"
        );

        if (!confirmed) return;

        try {
            setActionLoading(borrowingId);

            const response = await api.post(
                `/borrowings/${borrowingId}/return`
            );

            setBorrowings((previous) =>
                previous.map((item) =>
                    item.id === borrowingId ? response.data : item
                )
            );

            alert("Book returned successfully!");
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to return the book. Please try again."
            );
        } finally {
            setActionLoading(null);
        }
    };

    // Cancel reservation
    const handleCancelReservation = async (reservationId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this reservation?"
        );

        if (!confirmed) return;

        try {
            setActionLoading(reservationId);

            const response = await api.post(
                `/reservations/${reservationId}/cancel`
            );

            setReservations((previous) =>
                previous.map((item) =>
                    item.id === reservationId ? response.data : item
                )
            );

            alert("Reservation cancelled successfully!");
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to cancel reservation. Please try again."
            );
        } finally {
            setActionLoading(null);
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");

        navigate("/login");
    };

    // Dashboard calculations
    const activeBorrowings = borrowings.filter(
        (item) => item.status === "ACTIVE"
    );

    const returnedBorrowings = borrowings.filter(
        (item) => item.status === "RETURNED"
    );

    const activeReservations = reservations.filter(
        (item) => item.status === "WAITING"
    );

    const pendingFine = borrowings.reduce((total, item) => {
        if (!item.finePaid) {
            return total + (Number(item.fineAmount) || 0);
        }
        return total;
    }, 0);

    // Loading screen
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
                <RefreshCw className="w-10 h-10 text-blue-400 animate-spin mb-4" />
                <p className="text-slate-400">
                    Loading your dashboard...
                </p>
            </div>
        );
    }

    // Error screen
    if (error || !profile) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md text-center">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />

                    <h2 className="text-xl font-bold text-white">
                        Something went wrong
                    </h2>

                    <p className="text-slate-400 mt-3">
                        {error || "Unable to load your profile."}
                    </p>

                    <button
                        onClick={fetchDashboardData}
                        className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
                    >
                        Try Again
                    </button>

                    <button
                        onClick={handleLogout}
                        className="block mx-auto mt-4 text-slate-400 hover:text-white"
                    >
                        Logout
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* NAVBAR */}
            <nav className="border-b border-slate-800 bg-slate-950/95 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

                    <Link to="/" className="flex items-center gap-2">
                        <BookOpen className="w-8 h-8 text-blue-400" />
                        <span className="text-xl font-bold">
                            Digital Library
                        </span>
                    </Link>

                    <div className="flex items-center gap-4">

                        <Link
                            to="/books"
                            className="hidden sm:block text-slate-300 hover:text-white"
                        >
                            Browse Books
                        </Link>

                        <button
                            onClick={fetchDashboardData}
                            className="p-2 rounded-lg text-slate-300 hover:bg-slate-800"
                            title="Refresh dashboard"
                        >
                            <RefreshCw className="w-5 h-5" />
                        </button>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">Logout</span>
                        </button>

                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-6 py-10">

                {/* PAGE HEADING */}
                <div className="flex flex-wrap justify-between items-center gap-4 mb-10">

                    <div>
                        <p className="text-blue-400 font-semibold text-sm">
                            MEMBER PORTAL
                        </p>

                        <h1 className="text-3xl md:text-4xl font-bold mt-2">
                            My Dashboard
                        </h1>

                        <p className="text-slate-400 mt-2">
                            Welcome back, {profile.fullName}!
                            Manage your library activity here.
                        </p>
                    </div>

                    <Link
                        to="/books"
                        className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-xl flex items-center gap-2 font-semibold"
                    >
                        <BookOpen className="w-5 h-5" />
                        Explore Books
                    </Link>

                </div>

                {/* STATISTICS */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

                    {/* Total Borrowings */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-slate-400 text-sm">
                                    Total Borrowings
                                </p>

                                <h2 className="text-3xl font-bold mt-3">
                                    {borrowings.length}
                                </h2>
                            </div>

                            <div className="bg-blue-500/10 p-4 rounded-xl">
                                <Library className="w-7 h-7 text-blue-400" />
                            </div>
                        </div>
                    </div>

                    {/* Active Borrowings */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-slate-400 text-sm">
                                    Currently Borrowed
                                </p>

                                <h2 className="text-3xl font-bold mt-3">
                                    {activeBorrowings.length}
                                </h2>
                            </div>

                            <div className="bg-green-500/10 p-4 rounded-xl">
                                <BookMarked className="w-7 h-7 text-green-400" />
                            </div>
                        </div>
                    </div>

                    {/* Reservations */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-slate-400 text-sm">
                                    Active Reservations
                                </p>

                                <h2 className="text-3xl font-bold mt-3">
                                    {activeReservations.length}
                                </h2>
                            </div>

                            <div className="bg-purple-500/10 p-4 rounded-xl">
                                <Bookmark className="w-7 h-7 text-purple-400" />
                            </div>
                        </div>
                    </div>

                    {/* Pending Fine */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-slate-400 text-sm">
                                    Pending Fines
                                </p>

                                <h2 className="text-2xl font-bold mt-3">
                                    {formatCurrency(pendingFine)}
                                </h2>
                            </div>

                            <div className="bg-yellow-500/10 p-4 rounded-xl">
                                <IndianRupee className="w-7 h-7 text-yellow-400" />
                            </div>
                        </div>
                    </div>

                </div>

                {/* PROFILE SECTION */}
                <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 mb-10">

                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

                        <div className="flex items-center gap-3">
                            <UserCircle className="w-8 h-8 text-blue-400" />

                            <h2 className="text-2xl font-bold">
                                My Profile
                            </h2>
                        </div>

                        <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                            profile.enabled
                                ? "bg-green-500/10 text-green-400"
                                : "bg-red-500/10 text-red-400"
                        }`}>
                            {profile.enabled ? "Active Account" : "Disabled"}
                        </span>

                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                        <div className="flex items-center gap-4">
                            <div className="bg-blue-500/10 p-3 rounded-xl">
                                <UserCircle className="w-6 h-6 text-blue-400" />
                            </div>

                            <div>
                                <p className="text-slate-500 text-sm">
                                    Full Name
                                </p>
                                <p className="font-semibold">
                                    {profile.fullName}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="bg-blue-500/10 p-3 rounded-xl">
                                <Mail className="w-6 h-6 text-blue-400" />
                            </div>

                            <div>
                                <p className="text-slate-500 text-sm">
                                    Email Address
                                </p>
                                <p className="font-semibold break-all">
                                    {profile.email}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="bg-blue-500/10 p-3 rounded-xl">
                                <Phone className="w-6 h-6 text-blue-400" />
                            </div>

                            <div>
                                <p className="text-slate-500 text-sm">
                                    Phone Number
                                </p>
                                <p className="font-semibold">
                                    {profile.phone || "Not provided"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="bg-blue-500/10 p-3 rounded-xl">
                                <BookOpen className="w-6 h-6 text-blue-400" />
                            </div>

                            <div>
                                <p className="text-slate-500 text-sm">
                                    Account Role
                                </p>
                                <p className="font-semibold">
                                    {profile.role}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="bg-blue-500/10 p-3 rounded-xl">
                                <CalendarDays className="w-6 h-6 text-blue-400" />
                            </div>

                            <div>
                                <p className="text-slate-500 text-sm">
                                    Member Since
                                </p>
                                <p className="font-semibold">
                                    {profile.createdAt
                                        ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                        })
                                        : "Not available"}
                                </p>
                            </div>
                        </div>

                    </div>
                </section>

                {/* BORROWING AND RESERVATION TABS */}
                <section>

                    <div className="flex flex-wrap gap-3 border-b border-slate-800 mb-6">

                        <button
                            onClick={() => setActiveTab("borrowings")}
                            className={`flex items-center gap-2 px-5 py-3 font-semibold border-b-2 transition ${
                                activeTab === "borrowings"
                                    ? "border-blue-500 text-blue-400"
                                    : "border-transparent text-slate-400 hover:text-white"
                            }`}
                        >
                            <BookMarked className="w-5 h-5" />
                            My Borrowings ({borrowings.length})
                        </button>

                        <button
                            onClick={() => setActiveTab("reservations")}
                            className={`flex items-center gap-2 px-5 py-3 font-semibold border-b-2 transition ${
                                activeTab === "reservations"
                                    ? "border-blue-500 text-blue-400"
                                    : "border-transparent text-slate-400 hover:text-white"
                            }`}
                        >
                            <Bookmark className="w-5 h-5" />
                            My Reservations ({reservations.length})
                        </button>

                    </div>

                    {/* BORROWINGS */}
                    {activeTab === "borrowings" && (

                        <div className="space-y-5">

                            {borrowings.length === 0 ? (
                                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                                    <BookOpen className="w-14 h-14 text-slate-600 mx-auto mb-4" />

                                    <h3 className="text-xl font-semibold">
                                        No borrowing records
                                    </h3>

                                    <p className="text-slate-400 mt-2">
                                        You haven't borrowed any books yet.
                                    </p>

                                    <Link
                                        to="/books"
                                        className="inline-block mt-6 bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg"
                                    >
                                        Browse Books
                                    </Link>
                                </div>
                            ) : (
                                borrowings.map((item) => {

                                    const isActive = item.status === "ACTIVE";

                                    return (
                                        <div
                                            key={item.id}
                                            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition"
                                        >

                                            <div className="flex flex-wrap justify-between gap-4">

                                                <div className="flex items-start gap-4">

                                                    <div className="bg-blue-500/10 p-4 rounded-xl">
                                                        <BookOpen className="w-8 h-8 text-blue-400" />
                                                    </div>

                                                    <div>
                                                        <h3 className="text-xl font-bold">
                                                            {item.bookTitle}
                                                        </h3>

                                                        <p className="text-slate-500 text-sm mt-1">
                                                            Borrowing ID: #{item.id}
                                                        </p>
                                                    </div>

                                                </div>

                                                <span className={`h-fit px-4 py-2 rounded-full text-sm font-semibold ${
                                                    isActive
                                                        ? "bg-green-500/10 text-green-400"
                                                        : "bg-slate-700 text-slate-300"
                                                }`}>
                                                    {item.status}
                                                </span>

                                            </div>

                                            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-7">

                                                <div>
                                                    <p className="text-slate-500 text-sm flex items-center gap-2">
                                                        <CalendarDays className="w-4 h-4" />
                                                        Issue Date
                                                    </p>
                                                    <p className="font-semibold mt-2">
                                                        {formatDate(item.issueDate)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-slate-500 text-sm flex items-center gap-2">
                                                        <Clock className="w-4 h-4" />
                                                        Due Date
                                                    </p>
                                                    <p className="font-semibold mt-2">
                                                        {formatDate(item.dueDate)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-slate-500 text-sm">
                                                        Return Date
                                                    </p>
                                                    <p className="font-semibold mt-2">
                                                        {formatDate(item.returnDate)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-slate-500 text-sm">
                                                        Fine Amount
                                                    </p>
                                                    <p className={`font-semibold mt-2 ${
                                                        Number(item.fineAmount) > 0 && !item.finePaid
                                                            ? "text-yellow-400"
                                                            : "text-green-400"
                                                    }`}>
                                                        {formatCurrency(item.fineAmount)}
                                                    </p>

                                                    {Number(item.fineAmount) > 0 && (
                                                        <p className="text-xs mt-1 text-slate-500">
                                                            {item.finePaid ? "Paid" : "Unpaid"}
                                                        </p>
                                                    )}
                                                </div>

                                            </div>

                                            {isActive && (
                                                <div className="border-t border-slate-800 mt-6 pt-5 flex justify-end">

                                                    <button
                                                        onClick={() => handleReturnBook(item.id)}
                                                        disabled={actionLoading === item.id}
                                                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-2.5 rounded-lg font-semibold"
                                                    >
                                                        <RotateCcw className="w-4 h-4" />

                                                        {actionLoading === item.id
                                                            ? "Returning..."
                                                            : "Return Book"}
                                                    </button>

                                                </div>
                                            )}

                                        </div>
                                    );
                                })
                            )}

                            {returnedBorrowings.length > 0 && (
                                <p className="text-slate-500 text-sm flex items-center gap-2">
                                    <History className="w-4 h-4" />
                                    {returnedBorrowings.length} book(s) successfully returned.
                                </p>
                            )}

                        </div>
                    )}

                    {/* RESERVATIONS */}
                    {activeTab === "reservations" && (

                        <div className="space-y-5">

                            {reservations.length === 0 ? (
                                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                                    <Bookmark className="w-14 h-14 text-slate-600 mx-auto mb-4" />

                                    <h3 className="text-xl font-semibold">
                                        No reservations found
                                    </h3>

                                    <p className="text-slate-400 mt-2">
                                        Your book reservations will appear here.
                                    </p>

                                    <Link
                                        to="/books"
                                        className="inline-block mt-6 bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg"
                                    >
                                        Explore Books
                                    </Link>
                                </div>
                            ) : (
                                reservations.map((item) => {

                                    const isWaiting = item.status === "WAITING";

                                    return (
                                        <div
                                            key={item.id}
                                            className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                                        >

                                            <div className="flex flex-wrap justify-between gap-4">

                                                <div className="flex items-center gap-4">

                                                    <div className="bg-purple-500/10 p-4 rounded-xl">
                                                        <Bookmark className="w-8 h-8 text-purple-400" />
                                                    </div>

                                                    <div>
                                                        <h3 className="text-xl font-bold">
                                                            {item.bookTitle}
                                                        </h3>

                                                        <p className="text-slate-500 text-sm mt-1">
                                                            Reservation ID: #{item.id}
                                                        </p>
                                                    </div>

                                                </div>

                                                <span className={`h-fit px-4 py-2 rounded-full text-sm font-semibold ${
                                                    isWaiting
                                                        ? "bg-yellow-500/10 text-yellow-400"
                                                        : item.status === "FULFILLED"
                                                            ? "bg-green-500/10 text-green-400"
                                                            : "bg-slate-700 text-slate-300"
                                                }`}>
                                                    {item.status}
                                                </span>

                                            </div>

                                            <div className="grid sm:grid-cols-2 gap-5 mt-7">

                                                <div>
                                                    <p className="text-slate-500 text-sm">
                                                        Reservation Date
                                                    </p>
                                                    <p className="font-semibold mt-2">
                                                        {formatDate(item.reservationDate)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-slate-500 text-sm">
                                                        Fulfilled At
                                                    </p>
                                                    <p className="font-semibold mt-2">
                                                        {item.fulfilledAt
                                                            ? new Date(item.fulfilledAt).toLocaleString("en-IN")
                                                            : "Not fulfilled yet"}
                                                    </p>
                                                </div>

                                            </div>

                                            {isWaiting && (
                                                <div className="border-t border-slate-800 mt-6 pt-5 flex justify-end">

                                                    <button
                                                        onClick={() => handleCancelReservation(item.id)}
                                                        disabled={actionLoading === item.id}
                                                        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 px-5 py-2.5 rounded-lg font-semibold"
                                                    >
                                                        <XCircle className="w-4 h-4" />

                                                        {actionLoading === item.id
                                                            ? "Cancelling..."
                                                            : "Cancel Reservation"}
                                                    </button>

                                                </div>
                                            )}

                                        </div>
                                    );
                                })
                            )}

                        </div>
                    )}

                </section>

                {/* QUICK LINKS */}
                <section className="mt-12 bg-gradient-to-r from-blue-700 to-indigo-800 rounded-2xl p-8">

                    <div className="flex flex-wrap items-center justify-between gap-5">

                        <div>
                            <h2 className="text-2xl font-bold">
                                Ready to discover another book?
                            </h2>

                            <p className="text-blue-100 mt-2">
                                Explore our collection and find your next favourite read.
                            </p>
                        </div>

                        <Link
                            to="/books"
                            className="bg-white text-blue-700 hover:bg-blue-50 px-6 py-3 rounded-xl font-bold"
                        >
                            Browse Library
                        </Link>

                    </div>

                </section>

            </main>

            {/* FOOTER */}
            <footer className="border-t border-slate-800 py-7 mt-10">

                <div className="max-w-7xl mx-auto px-6 text-center text-slate-500 text-sm">
                    © {new Date().getFullYear()} Digital Library Management System.
                    All rights reserved.
                </div>

            </footer>

        </div>
    );
}

export default MemberDashboard;
