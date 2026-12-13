
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, CalendarDays, Library, User } from "lucide-react";
import api from "../services/api";

function BookDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchBook();
    }, [id]);

    const fetchBook = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await api.get(`/books/${id}`);
            setBook(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load this book."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleBookAction = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login", {
                state: { from: location.pathname },
            });
            return;
        }

        setActionLoading(true);
        setError("");
        setMessage("");

        try {
            if (book.availableQuantity > 0) {
                const response = await api.post(`/borrowings/${book.id}`);
                setMessage(
                    response.data?.message || "Book issued successfully!"
                );
            } else {
                const response = await api.post(`/reservations/${book.id}`);
                setMessage(
                    response.data?.message || "Book reserved successfully!"
                );
            }

            await fetchBook();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "The request could not be completed. Please try again."
            );
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center text-slate-500">
                Loading book details...
            </div>
        );
    }

    if (error && !book) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-5">
                <p className="text-red-600">{error}</p>
                <Link to="/books" className="font-semibold text-blue-600">
                    Back to Books
                </Link>
            </div>
        );
    }

    if (!book) return null;

    const isAvailable = book.availableQuantity > 0;

    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="flex items-center justify-between border-b bg-white px-6 py-4">
                <Link to="/" className="flex items-center gap-2 text-xl font-bold">
                    <BookOpen className="text-blue-600" />
                    Digital<span className="text-blue-600">Library</span>
                </Link>

                <Link
                    to="/books"
                    className="flex items-center gap-2 text-slate-600 hover:text-blue-600"
                >
                    <ArrowLeft size={18} />
                    All Books
                </Link>
            </nav>

            <main className="mx-auto max-w-6xl px-6 py-12">
                <Link
                    to="/books"
                    className="inline-flex items-center gap-2 text-sm font-medium text-blue-600"
                >
                    <ArrowLeft size={17} />
                    Back to Catalogue
                </Link>

                <div className="mt-8 grid gap-10 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
                    <div className="flex min-h-80 items-center justify-center rounded-2xl bg-slate-100 p-8">
                        {book.coverImageUrl ? (
                            <img
                                src={book.coverImageUrl}
                                alt={book.title}
                                className="max-h-[430px] max-w-full object-contain"
                            />
                        ) : (
                            <BookOpen size={110} className="text-slate-300" />
                        )}
                    </div>

                    <div className="flex flex-col justify-center">
            <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
              {book.category || "General"}
            </span>

                        <h1 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
                            {book.title}
                        </h1>

                        <p className="mt-3 flex items-center gap-2 text-slate-500">
                            <User size={18} />
                            {book.author}
                        </p>

                        <div className="my-7 space-y-4 border-y py-6 text-sm text-slate-600">
                            <div className="flex items-center gap-3">
                                <Library size={18} className="text-blue-600" />
                                <span>ISBN: {book.isbn || "Not provided"}</span>
                            </div>

                            <div className="flex items-center gap-3">
                                <BookOpen size={18} className="text-blue-600" />
                                <span>Total copies: {book.totalQuantity}</span>
                            </div>

                            <div className="flex items-center gap-3">
                                <CalendarDays size={18} className="text-blue-600" />
                                <span>Available copies: {book.availableQuantity}</span>
                            </div>
                        </div>

                        <h2 className="text-lg font-bold">About this book</h2>
                        <p className="mt-2 whitespace-pre-line leading-7 text-slate-600">
                            {book.description || "No description has been added for this book yet."}
                        </p>

                        <div className="mt-6">
              <span className={`inline-block rounded-full px-4 py-2 text-sm font-semibold ${
                  isAvailable
                      ? "bg-green-50 text-green-700"
                      : "bg-orange-50 text-orange-700"
              }`}>
                {isAvailable ? "Available for issue" : "Currently unavailable"}
              </span>
                        </div>

                        {message && (
                            <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                {message}
                            </div>
                        )}

                        {error && (
                            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleBookAction}
                            disabled={actionLoading}
                            className="mt-6 w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {actionLoading
                                ? "Please wait..."
                                : isAvailable
                                    ? "Issue This Book"
                                    : "Reserve This Book"}
                        </button>

                        <p className="mt-3 text-center text-xs text-slate-400">
                            {isAvailable
                                ? "You can borrow this book for the library's standard loan period."
                                : "Join the reservation queue and wait for availability."}
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default BookDetails;
