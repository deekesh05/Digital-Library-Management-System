
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, BookOpen, ArrowLeft } from "lucide-react";
import api from "../services/api";

function Books() {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await api.get("/books");
            setBooks(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load books. Please check the backend."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredBooks = books.filter((book) =>
        `${book.title} ${book.author} ${book.category || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="flex items-center justify-between border-b bg-white px-6 py-4">
                <Link to="/" className="flex items-center gap-2 text-xl font-bold">
                    <BookOpen className="text-blue-600" />
                    Digital<span className="text-blue-600">Library</span>
                </Link>

                <Link to="/" className="flex items-center gap-2 text-slate-600 hover:text-blue-600">
                    <ArrowLeft size={18} />
                    Home
                </Link>
            </nav>

            <main className="mx-auto max-w-7xl px-6 py-12">
                <p className="font-semibold text-blue-600">EXPLORE OUR COLLECTION</p>
                <h1 className="mt-2 text-4xl font-extrabold text-slate-900">
                    Book Catalogue
                </h1>
                <p className="mt-3 text-slate-500">
                    Discover books available in our digital library.
                </p>

                <div className="mt-8 flex max-w-xl items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-sm">
                    <Search className="text-slate-400" size={21} />
                    <input
                        type="text"
                        placeholder="Search by title, author or category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full outline-none"
                    />
                </div>

                {loading && (
                    <p className="py-20 text-center text-slate-500">Loading books...</p>
                )}

                {error && (
                    <div className="mt-8 rounded-xl bg-red-50 p-5 text-red-600">
                        {error}
                        <button onClick={fetchBooks} className="ml-3 font-semibold underline">
                            Retry
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        <div className="mt-8 flex items-center justify-between">
                            <h2 className="text-lg font-bold">All Books</h2>
                            <span className="text-sm text-slate-500">
                {filteredBooks.length} books found
              </span>
                        </div>

                        {filteredBooks.length === 0 ? (
                            <div className="mt-10 rounded-2xl bg-white p-12 text-center shadow-sm">
                                <BookOpen className="mx-auto text-slate-300" size={45} />
                                <h3 className="mt-4 text-xl font-bold">No books found</h3>
                                <p className="mt-2 text-slate-500">
                                    Try another search or check back later.
                                </p>
                            </div>
                        ) : (
                            <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
                                {filteredBooks.map((book) => (
                                    <div
                                        key={book.id}
                                        className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                                    >
                                        <div className="flex h-64 items-center justify-center bg-slate-100 p-5">
                                            {book.coverImageUrl ? (
                                                <img
                                                    src={book.coverImageUrl}
                                                    alt={book.title}
                                                    className="h-full max-w-full object-contain"
                                                />
                                            ) : (
                                                <BookOpen size={65} className="text-slate-300" />
                                            )}
                                        </div>

                                        <div className="p-5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                        {book.category || "General"}
                      </span>

                                            <h3 className="mt-2 text-lg font-bold">{book.title}</h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                By {book.author}
                                            </p>

                                            <p className="mt-3 text-sm text-slate-600">
                                                Available copies: {book.availableQuantity}
                                            </p>

                                            <div className="mt-4 flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${
                            book.availableQuantity > 0
                                ? "text-green-700"
                                : "text-orange-600"
                        }`}>
                          {book.availableQuantity > 0
                              ? "Available"
                              : "Unavailable"}
                        </span>

                                                <Link
                                                    to={`/books/${book.id}`}
                                                    className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                                                >
                                                    View Details
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default Books;
