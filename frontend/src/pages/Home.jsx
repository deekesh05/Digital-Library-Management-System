
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    BookOpen,
    Search,
    ArrowRight,
    BookMarked,
    Users,
    LogOut,
    UserCircle,
} from "lucide-react";
import api from "../services/api";

function Home() {
    const navigate = useNavigate();

    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const [isLoggedIn, setIsLoggedIn] = useState(
        () => Boolean(localStorage.getItem("token"))
    );

    // Fetch books from backend
    useEffect(() => {
        const fetchBooks = async () => {
            try {
                setLoading(true);

                const response = await api.get("/books");

                setBooks(
                    Array.isArray(response.data) ? response.data : []
                );
            } catch (err) {
                setError(
                    "Unable to load books. Please make sure the backend server is running."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchBooks();
    }, []);

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");

        setIsLoggedIn(false);
        navigate("/");
    };

    // Search books
    const filteredBooks = books.filter((book) => {
        const query = search.toLowerCase();

        return (
            book.title?.toLowerCase().includes(query) ||
            book.author?.toLowerCase().includes(query) ||
            book.category?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* NAVBAR */}
            <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

                    {/* LOGO */}
                    <Link to="/" className="flex items-center gap-2">
                        <BookOpen className="w-8 h-8 text-blue-400" />

                        <span className="text-xl font-bold">
                            Digital Library
                        </span>
                    </Link>

                    {/* NAVIGATION */}
                    <div className="flex items-center gap-3">

                        <Link
                            to="/books"
                            className="hidden sm:block text-slate-300 hover:text-white transition"
                        >
                            Browse Books
                        </Link>
                        <Link
                            to="/contact"
                            className="hidden sm:block text-slate-300 hover:text-white transition"
                        >
                            Contact Us
                        </Link>
                        {isLoggedIn ? (
                            <>
                                <Link
                                    to="/dashboard"
                                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-medium transition"
                                >
                                    My Dashboard
                                </Link>

                                <span className="hidden sm:flex items-center gap-2 text-slate-300">
                                    <UserCircle className="w-5 h-5" />
                                    Welcome
                                </span>

                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="text-slate-300 hover:text-white px-3 py-2 transition"
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-medium transition"
                                >
                                    Register
                                </Link>
                            </>
                        )}

                    </div>
                </div>
            </nav>

            {/* HERO SECTION */}
            <section className="relative overflow-hidden">

                {/* Background glow */}
                <div className="absolute top-10 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto px-6 py-16 md:py-20">

                    <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center">

                        {/* LEFT CONTENT */}
                        <div className="relative z-10">

                            <p className="inline-flex items-center gap-2 text-blue-400 font-semibold mb-5 bg-blue-500/10 px-4 py-2 rounded-full text-sm">
                                <BookOpen className="w-4 h-4" />
                                YOUR DIGITAL READING SPACE
                            </p>

                            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
                                Discover. Read.

                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                                    Grow.
                                </span>
                            </h1>

                            <p className="text-slate-400 text-lg mt-6 leading-relaxed max-w-xl">
                                Your gateway to knowledge. Explore a world
                                of books, borrow your favourites, and make
                                learning a daily habit.
                            </p>

                            {/* BUTTONS */}
                            <div className="flex flex-wrap gap-4 mt-8">

                                <Link
                                    to="/books"
                                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-1"
                                >
                                    Explore Books
                                    <ArrowRight className="w-5 h-5" />
                                </Link>

                                {!isLoggedIn && (
                                    <Link
                                        to="/register"
                                        className="inline-flex items-center gap-2 border border-slate-600 hover:border-blue-400 hover:bg-slate-900 px-6 py-3 rounded-xl font-semibold transition duration-300"
                                    >
                                        Create Account
                                    </Link>
                                )}

                            </div>

                            {/* SMALL TRUST TEXT */}
                            <div className="flex flex-wrap items-center gap-5 mt-8 text-sm text-slate-500">
                                <span className="flex items-center gap-2">
                                    <BookOpen className="w-4 h-4 text-blue-400" />
                                    Explore Books
                                </span>

                                <span className="flex items-center gap-2">
                                    <BookMarked className="w-4 h-4 text-blue-400" />
                                    Borrow & Reserve
                                </span>
                            </div>

                        </div>

                        {/* RIGHT HERO IMAGE */}
                        <div className="relative flex justify-center items-center">

                            <div className="absolute w-72 h-72 md:w-96 md:h-96 bg-blue-600/20 rounded-full blur-3xl" />

                            <img
                                src="/book-covers/hero-3d-book.png"
                                alt="3D Digital Library floating books illustration"
                                className="relative z-10 w-full max-w-2xl h-auto object-contain drop-shadow-2xl hover:scale-105 transition duration-500"
                            />

                        </div>

                    </div>
                </div>
            </section>

            {/* FEATURES SECTION */}
            <section className="bg-slate-900/80 py-16 border-y border-slate-800">

                <div className="max-w-7xl mx-auto px-6">

                    <div className="text-center mb-12">
                        <p className="text-blue-400 font-semibold text-sm mb-2">
                            WHY CHOOSE US
                        </p>

                        <h2 className="text-3xl md:text-4xl font-bold">
                            Everything You Need
                        </h2>

                        <p className="text-slate-400 mt-3">
                            A smarter and simpler way to manage your reading.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">

                        {/* FEATURE 1 */}
                        <div className="bg-slate-800/80 border border-slate-700 p-7 rounded-2xl hover:border-blue-500 hover:-translate-y-1 transition duration-300">

                            <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center mb-5">
                                <BookOpen className="w-8 h-8 text-blue-400" />
                            </div>

                            <h3 className="text-xl font-semibold mb-3">
                                Browse Books
                            </h3>

                            <p className="text-slate-400 leading-relaxed">
                                Explore the available collection and find
                                books by title, author, or category.
                            </p>

                        </div>

                        {/* FEATURE 2 */}
                        <div className="bg-slate-800/80 border border-slate-700 p-7 rounded-2xl hover:border-blue-500 hover:-translate-y-1 transition duration-300">

                            <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center mb-5">
                                <BookMarked className="w-8 h-8 text-blue-400" />
                            </div>

                            <h3 className="text-xl font-semibold mb-3">
                                Borrow and Reserve
                            </h3>

                            <p className="text-slate-400 leading-relaxed">
                                Borrow available books or reserve books
                                that are currently unavailable.
                            </p>

                        </div>

                        {/* FEATURE 3 */}
                        <div className="bg-slate-800/80 border border-slate-700 p-7 rounded-2xl hover:border-blue-500 hover:-translate-y-1 transition duration-300">

                            <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center mb-5">
                                <Users className="w-8 h-8 text-blue-400" />
                            </div>

                            <h3 className="text-xl font-semibold mb-3">
                                Manage Your Account
                            </h3>

                            <p className="text-slate-400 leading-relaxed">
                                Access your library account and keep
                                track of your borrowing activity.
                            </p>

                        </div>

                    </div>
                </div>
            </section>

            {/* FEATURED BOOKS SECTION */}
            <section className="max-w-7xl mx-auto px-6 py-16">

                {/* SECTION HEADER */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

                    <div>
                        <p className="text-blue-400 font-semibold text-sm">
                            LIBRARY COLLECTION
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            Featured Books
                        </h2>

                        <p className="text-slate-400 mt-2">
                            Discover something new to read today.
                        </p>
                    </div>

                    <Link
                        to="/books"
                        className="text-blue-400 hover:text-blue-300 flex items-center gap-2 transition"
                    >
                        View All Books
                        <ArrowRight className="w-4 h-4" />
                    </Link>

                </div>

                {/* SEARCH */}
                <div className="relative max-w-md mb-8">

                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search books by title, author or category..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    />

                </div>

                {/* LOADING */}
                {loading && (
                    <p className="text-slate-400 text-center py-10">
                        Loading books...
                    </p>
                )}

                {/* ERROR */}
                {error && (
                    <p className="text-red-400 text-center py-10">
                        {error}
                    </p>
                )}

                {/* NO BOOKS */}
                {!loading && !error && filteredBooks.length === 0 && (
                    <div className="text-center py-16 bg-slate-900 rounded-2xl border border-slate-800">

                        <BookOpen className="w-14 h-14 text-slate-600 mx-auto mb-4" />

                        <h3 className="text-xl font-semibold">
                            No books found
                        </h3>

                        <p className="text-slate-400 mt-2">
                            Try searching with a different title or author.
                        </p>

                    </div>
                )}

                {/* BOOK CARDS */}
                {!loading && !error && filteredBooks.length > 0 && (

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                        {filteredBooks.slice(0, 8).map((book) => (

                            <div
                                key={book.id}
                                className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-blue-500 hover:-translate-y-1 transition duration-300"
                            >

                                {/* BOOK IMAGE */}
                                <div className="h-56 bg-slate-800 flex items-center justify-center overflow-hidden">

                                    {book.coverImageUrl ? (
                                        <img
                                            src={book.coverImageUrl}
                                            alt={book.title}
                                            onError={(event) => {
                                                event.currentTarget.style.display = "none";
                                            }}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                        />
                                    ) : (
                                        <BookOpen className="w-20 h-20 text-blue-400" />
                                    )}

                                </div>

                                {/* BOOK DETAILS */}
                                <div className="p-5">

                                    <p className="text-blue-400 text-sm mb-2">
                                        {book.category || "General"}
                                    </p>

                                    <h3 className="font-bold text-lg line-clamp-1">
                                        {book.title}
                                    </h3>

                                    <p className="text-slate-400 text-sm mt-1 line-clamp-1">
                                        {book.author}
                                    </p>

                                    <p className="text-slate-400 text-sm mt-3">
                                        Available: {book.availableQuantity ?? 0}
                                    </p>

                                    <Link
                                        to={`/books/${book.id}`}
                                        className="block text-center bg-blue-600 hover:bg-blue-700 rounded-lg py-2 mt-5 font-semibold transition"
                                    >
                                        View Details
                                    </Link>

                                </div>

                            </div>

                        ))}

                    </div>
                )}

            </section>

            {/* FOOTER */}
            <footer className="border-t border-slate-800 bg-slate-950 py-8">

                <div className="max-w-7xl mx-auto px-6 text-center">

                    <div className="flex items-center justify-center gap-2 mb-3">
                        <BookOpen className="w-6 h-6 text-blue-400" />

                        <span className="font-bold text-lg">
                            Digital Library
                        </span>
                    </div>

                    <p className="text-slate-500 text-sm">
                        © {new Date().getFullYear()} Digital Library Management System.
                        All rights reserved.
                    </p>

                    <p className="text-slate-600 text-xs mt-2">
                        Read. Learn. Grow.
                    </p>

                    <div className="mt-4">
                        <Link
                            to="/contact"
                            className="text-blue-400 hover:text-blue-300 text-sm transition"
                        >
                            Contact Us
                        </Link>
                    </div>

                </div>

            </footer>

        </div>
    );
}

export default Home;
