
import { useEffect, useState } from "react";
import {
    BookOpen,
    Users,
    ClipboardList,
    Plus,
    Pencil,
    Trash2,
    LayoutDashboard,
    RefreshCw,
    LogOut,
    X,
    CalendarCheck,
    Mail
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../services/api";

const emptyBook = {
    title: "",
    author: "",
    isbn: "",
    category: "",
    totalQuantity: 1,
    description: "",
    coverImageUrl: ""
};

function AdminDashboard() {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("overview");

    const [books, setBooks] = useState([]);
    const [members, setMembers] = useState([]);
    const [borrowings, setBorrowings] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [contactQueries, setContactQueries] = useState([]);

    const [form, setForm] = useState(emptyBook);
    const [editingId, setEditingId] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [processingReservation, setProcessingReservation] = useState(null);
    const [processingFine, setProcessingFine] = useState(null);
    const [processingQuery, setProcessingQuery] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Load Dashboard Data
    const loadDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                bookResult,
                memberResult,
                borrowingResult,
                reservationResult,
                contactResult
            ] = await Promise.all([
                api.get("/books"),
                api.get("/users"),
                api.get("/borrowings"),
                api.get("/reservations"),
                api.get("/contact")
            ]);

            setBooks(Array.isArray(bookResult.data) ? bookResult.data : []);
            setMembers(Array.isArray(memberResult.data) ? memberResult.data : []);
            setBorrowings(Array.isArray(borrowingResult.data) ? borrowingResult.data : []);
            setReservations(Array.isArray(reservationResult.data) ? reservationResult.data : []);
            setContactQueries(Array.isArray(contactResult.data) ? contactResult.data : []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Could not load dashboard data. Check your admin login and backend."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    // Add Book
    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyBook);
        setShowForm(true);
        setMessage("");
        setError("");
    };

    // Edit Book
    const openEditForm = (book) => {
        setEditingId(book.id);

        setForm({
            title: book.title || "",
            author: book.author || "",
            isbn: book.isbn || "",
            category: book.category || "",
            totalQuantity: book.totalQuantity ?? 1,
            description: book.description || "",
            coverImageUrl: book.coverImageUrl || ""
        });

        setShowForm(true);
        setMessage("");
        setError("");
    };

    // Book Form Changes
    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: name === "totalQuantity" ? Number(value) : value
        }));
    };

    // Save Book
    const saveBook = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        try {
            if (editingId) {
                await api.put(`/books/${editingId}`, form);
                setMessage("Book updated successfully.");
            } else {
                await api.post("/books", form);
                setMessage("Book added successfully.");
            }

            setShowForm(false);
            setForm(emptyBook);
            setEditingId(null);

            await loadDashboard();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to save book."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete Book
    const deleteBook = async (book) => {
        if (!window.confirm(`Delete "${book.title}"?`)) return;

        setError("");
        setMessage("");

        try {
            await api.delete(`/books/${book.id}`);
            setMessage("Book deleted successfully.");
            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to delete this book."
            );
        }
    };

    // Enable / Disable Member
    const toggleMemberStatus = async (member) => {
        const newStatus = !member.enabled;
        const action = newStatus ? "enable" : "disable";

        if (!window.confirm(
            `Are you sure you want to ${action} ${member.fullName}?`
        )) return;

        setError("");
        setMessage("");

        try {
            await api.patch(`/users/members/${member.id}/status`, null, {
                params: { enabled: newStatus }
            });

            setMessage(
                `${member.fullName} ${newStatus ? "enabled" : "disabled"} successfully.`
            );

            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                `Unable to ${action} member.`
            );
        }
    };

    // Fulfill Reservation
    const fulfillReservation = async (reservation) => {
        if (!window.confirm(
            `Fulfill reservation for "${reservation.bookTitle}" requested by ${reservation.memberName}?`
        )) return;

        setProcessingReservation(reservation.id);
        setError("");
        setMessage("");

        try {
            await api.post(`/reservations/${reservation.id}/fulfill`);

            setMessage(
                `Reservation for "${reservation.bookTitle}" fulfilled successfully.`
            );

            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to fulfill reservation. Check book availability."
            );
        } finally {
            setProcessingReservation(null);
        }
    };

    // Mark Fine as Paid
    const markFineAsPaid = async (borrowing) => {
        const fineAmount = Number(borrowing.fineAmount || 0);

        if (borrowing.finePaid || fineAmount <= 0) return;

        if (!window.confirm(
            `Confirm that ₹${fineAmount.toFixed(2)} has been received from ${borrowing.memberName}?`
        )) return;

        setProcessingFine(borrowing.id);
        setError("");
        setMessage("");

        try {
            await api.patch(`/borrowings/${borrowing.id}/pay-fine`);

            setMessage(
                `Fine of ₹${fineAmount.toFixed(2)} marked as paid successfully.`
            );

            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to update fine payment status."
            );
        } finally {
            setProcessingFine(null);
        }
    };

    // Update Contact Query Status
    const updateQueryStatus = async (queryId, status) => {
        setProcessingQuery(queryId);
        setError("");
        setMessage("");

        try {
            await api.patch(`/contact/${queryId}/status`, { status });

            setMessage("Contact query status updated successfully.");
            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to update contact query status."
            );
        } finally {
            setProcessingQuery(null);
        }
    };

    // Delete Contact Query
    const deleteQuery = async (query) => {
        if (!window.confirm(`Delete contact query from ${query.name}?`)) {
            return;
        }

        setProcessingQuery(query.id);
        setError("");
        setMessage("");

        try {
            await api.delete(`/contact/${query.id}`);

            setMessage("Contact query deleted successfully.");
            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to delete contact query."
            );
        } finally {
            setProcessingQuery(null);
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
        navigate("/login");
    };

    // Statistics
    const activeBorrowings = borrowings.filter(
        item => item.status === "ACTIVE"
    );

    const activeMembers = members.filter(
        member => member.enabled
    );

    const pendingFine = borrowings
        .filter(item => !item.finePaid && Number(item.fineAmount || 0) > 0)
        .reduce((sum, item) => sum + Number(item.fineAmount || 0), 0);

    const paidFine = borrowings
        .filter(item => item.finePaid && Number(item.fineAmount || 0) > 0)
        .reduce((sum, item) => sum + Number(item.fineAmount || 0), 0);

    const unresolvedQueries = contactQueries.filter(
        query => query.status !== "RESOLVED"
    );

    const formatDate = (value) => {
        if (!value) return "—";
        return new Date(value).toLocaleDateString();
    };

    // Navigation Tabs
    const tabs = [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        { id: "books", label: "Books", icon: BookOpen },
        { id: "members", label: "Members", icon: Users },
        { id: "borrowings", label: "Borrowings", icon: ClipboardList },
        { id: "reservations", label: "Reservations", icon: CalendarCheck },
        { id: "contact", label: "Contact Queries", icon: Mail }
    ];

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900">

            {/* HEADER */}
            <header className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <BookOpen className="text-blue-400 w-8 h-8" />
                    <div>
                        <h1 className="font-bold text-xl">Digital Library</h1>
                        <p className="text-xs text-slate-400">Administrator Panel</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={loadDashboard}
                        className="p-2 rounded-lg hover:bg-slate-800"
                        title="Refresh"
                    >
                        <RefreshCw size={19} />
                    </button>

                    <button
                        onClick={logout}
                        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>
            </header>

            <div className="max-w-7xl mx-auto p-5 md:p-8">

                {/* NAVIGATION */}
                <div className="flex flex-wrap gap-2 mb-7">
                    {tabs.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => {
                                setActiveTab(id);
                                setError("");
                                setMessage("");
                            }}
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium ${
                                activeTab === id
                                    ? "bg-blue-600 text-white"
                                    : "bg-white text-slate-600 hover:bg-slate-200"
                            }`}
                        >
                            <Icon size={18} />
                            {label}

                            {id === "reservations" && reservations.length > 0 && (
                                <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                                    {reservations.length}
                                </span>
                            )}

                            {id === "contact" && unresolvedQueries.length > 0 && (
                                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                                    {unresolvedQueries.length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* ERROR */}
                {error && (
                    <div className="mb-5 p-4 rounded-xl bg-red-50 text-red-700 border border-red-200">
                        {error}
                    </div>
                )}

                {/* SUCCESS */}
                {message && (
                    <div className="mb-5 p-4 rounded-xl bg-green-50 text-green-700 border border-green-200">
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="bg-white rounded-2xl p-12 text-center text-slate-500">
                        Loading dashboard...
                    </div>
                ) : (
                    <>

                        {/* OVERVIEW */}
                        {activeTab === "overview" && (
                            <>
                                <h2 className="text-2xl font-bold mb-6">
                                    Dashboard Overview
                                </h2>

                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
                                    {[
                                        { label: "Total Books", value: books.length, icon: BookOpen },
                                        { label: "Total Members", value: members.length, icon: Users },
                                        { label: "Active Members", value: activeMembers.length, icon: Users },
                                        { label: "Active Borrowings", value: activeBorrowings.length, icon: ClipboardList },
                                        { label: "Waiting Reservations", value: reservations.length, icon: CalendarCheck },
                                        { label: "Unresolved Queries", value: unresolvedQueries.length, icon: Mail }
                                    ].map(({ label, value, icon: Icon }) => (
                                        <div key={label} className="bg-white p-6 rounded-2xl shadow-sm">
                                            <Icon className="text-blue-600 mb-4" size={27} />
                                            <p className="text-slate-500">{label}</p>
                                            <p className="text-3xl font-bold mt-1">{value}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* RECENT BORROWINGS */}
                                <div className="bg-white rounded-2xl p-6 mt-7">
                                    <h3 className="font-bold text-lg mb-4">
                                        Recent Borrowings
                                    </h3>

                                    {borrowings.length === 0 ? (
                                        <p className="text-slate-500">
                                            No borrowing records found.
                                        </p>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="text-slate-500 border-b">
                                                <tr>
                                                    <th className="py-3">Member</th>
                                                    <th>Book</th>
                                                    <th>Due Date</th>
                                                    <th>Status</th>
                                                </tr>
                                                </thead>
                                                <tbody>
                                                {borrowings.slice(0, 5).map(item => (
                                                    <tr key={item.id} className="border-b last:border-0">
                                                        <td className="py-3">{item.memberName}</td>
                                                        <td>{item.bookTitle}</td>
                                                        <td>{formatDate(item.dueDate)}</td>
                                                        <td>{item.status}</td>
                                                    </tr>
                                                ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {/* BOOK MANAGEMENT */}
                        {activeTab === "books" && (
                            <section className="bg-white rounded-2xl p-5 md:p-7 shadow-sm">

                                <div className="flex justify-between items-center gap-4 mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold">Manage Books</h2>
                                        <p className="text-slate-500 text-sm mt-1">
                                            Add, edit and remove library books.
                                        </p>
                                    </div>

                                    <button
                                        onClick={openAddForm}
                                        className="bg-blue-600 text-white rounded-lg px-4 py-2 flex items-center gap-2"
                                    >
                                        <Plus size={18} />
                                        Add Book
                                    </button>
                                </div>

                                {showForm && (
                                    <form
                                        onSubmit={saveBook}
                                        className="bg-slate-50 border rounded-xl p-5 mb-6"
                                    >
                                        <div className="flex justify-between mb-4">
                                            <h3 className="font-bold">
                                                {editingId ? "Edit Book" : "Add New Book"}
                                            </h3>

                                            <button
                                                type="button"
                                                onClick={() => setShowForm(false)}
                                            >
                                                <X />
                                            </button>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-4">
                                            {[
                                                ["title", "Title"],
                                                ["author", "Author"],
                                                ["isbn", "ISBN"],
                                                ["category", "Category"],
                                                ["totalQuantity", "Total Quantity"],
                                                ["coverImageUrl", "Cover Image URL"]
                                            ].map(([name, label]) => (
                                                <label key={name} className="text-sm font-medium">
                                                    {label}
                                                    <input
                                                        name={name}
                                                        type={name === "totalQuantity" ? "number" : "text"}
                                                        min={name === "totalQuantity" ? "0" : undefined}
                                                        required={["title", "author", "totalQuantity"].includes(name)}
                                                        value={form[name]}
                                                        onChange={handleFormChange}
                                                        className="block w-full mt-1 p-3 rounded-lg border bg-white"
                                                    />
                                                </label>
                                            ))}
                                        </div>

                                        <label className="block text-sm font-medium mt-4">
                                            Description
                                            <textarea
                                                name="description"
                                                value={form.description}
                                                onChange={handleFormChange}
                                                rows="3"
                                                className="block w-full mt-1 p-3 rounded-lg border bg-white"
                                            />
                                        </label>

                                        <button
                                            disabled={saving}
                                            className="mt-4 bg-blue-600 disabled:opacity-50 text-white px-6 py-3 rounded-lg"
                                        >
                                            {saving
                                                ? "Saving..."
                                                : editingId
                                                    ? "Update Book"
                                                    : "Add Book"}
                                        </button>
                                    </form>
                                )}

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="p-3">Book</th>
                                            <th className="p-3">Category</th>
                                            <th className="p-3">Total</th>
                                            <th className="p-3">Available</th>
                                            <th className="p-3">Actions</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {books.map(book => (
                                            <tr key={book.id} className="border-b">
                                                <td className="p-3">
                                                    <p className="font-semibold">{book.title}</p>
                                                    <p className="text-slate-500">{book.author}</p>
                                                </td>
                                                <td className="p-3">{book.category}</td>
                                                <td className="p-3">{book.totalQuantity}</td>
                                                <td className="p-3">{book.availableQuantity}</td>
                                                <td className="p-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => openEditForm(book)}
                                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                                                            title="Edit"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>
                                                        <button
                                                            onClick={() => deleteBook(book)}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {books.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="p-6 text-center text-slate-500">
                                                    No books found.
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        )}

                        {/* MEMBER MANAGEMENT */}
                        {activeTab === "members" && (
                            <section className="bg-white rounded-2xl p-5 md:p-7 shadow-sm">

                                <div className="flex justify-between items-center gap-3 mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold">Manage Members</h2>
                                        <p className="text-slate-500 text-sm mt-1">
                                            View and manage registered library members.
                                        </p>
                                    </div>

                                    <span className="text-sm text-slate-600">
                                        Total Members: <strong>{members.length}</strong>
                                    </span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="p-3">Name</th>
                                            <th className="p-3">Email</th>
                                            <th className="p-3">Phone</th>
                                            <th className="p-3">Role</th>
                                            <th className="p-3">Status</th>
                                            <th className="p-3">Action</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {members.map(member => (
                                            <tr key={member.id} className="border-b">
                                                <td className="p-3 font-medium">{member.fullName}</td>
                                                <td className="p-3">{member.email}</td>
                                                <td className="p-3">{member.phone || "—"}</td>
                                                <td className="p-3">{member.role}</td>
                                                <td className="p-3">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                            member.enabled
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-red-100 text-red-700"
                                                        }`}>
                                                            {member.enabled ? "Active" : "Disabled"}
                                                        </span>
                                                </td>
                                                <td className="p-3">
                                                    <button
                                                        onClick={() => toggleMemberStatus(member)}
                                                        className={`px-3 py-2 rounded-lg text-white text-xs font-semibold ${
                                                            member.enabled
                                                                ? "bg-red-600 hover:bg-red-700"
                                                                : "bg-green-600 hover:bg-green-700"
                                                        }`}
                                                    >
                                                        {member.enabled ? "Disable" : "Enable"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}

                                        {members.length === 0 && (
                                            <tr>
                                                <td colSpan="6" className="p-6 text-center text-slate-500">
                                                    No members found.
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        )}

                        {/* BORROWING MANAGEMENT */}
                        {activeTab === "borrowings" && (
                            <section className="bg-white rounded-2xl p-5 md:p-7 shadow-sm">

                                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold">
                                            All Borrowing Records
                                        </h2>
                                        <p className="text-slate-500 text-sm mt-1">
                                            Monitor issued books, returns and fine payments.
                                        </p>
                                    </div>

                                    <div className="flex gap-3 flex-wrap">
                                        <span className="bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-semibold">
                                            Pending: ₹{pendingFine.toFixed(2)}
                                        </span>

                                        <span className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-sm font-semibold">
                                            Paid: ₹{paidFine.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="p-3">Member</th>
                                            <th className="p-3">Book</th>
                                            <th className="p-3">Issue Date</th>
                                            <th className="p-3">Due Date</th>
                                            <th className="p-3">Return Date</th>
                                            <th className="p-3">Fine Amount</th>
                                            <th className="p-3">Payment Status</th>
                                            <th className="p-3">Action</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {borrowings.map(item => (
                                            <tr key={item.id} className="border-b">
                                                <td className="p-3 font-medium">{item.memberName}</td>
                                                <td className="p-3">{item.bookTitle}</td>
                                                <td className="p-3">{formatDate(item.issueDate)}</td>
                                                <td className="p-3">{formatDate(item.dueDate)}</td>
                                                <td className="p-3">{formatDate(item.returnDate)}</td>
                                                <td className="p-3 font-semibold">
                                                    ₹{Number(item.fineAmount || 0).toFixed(2)}
                                                </td>
                                                <td className="p-3">
                                                    {Number(item.fineAmount || 0) <= 0 ? (
                                                        <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-semibold">
                                                                No Fine
                                                            </span>
                                                    ) : item.finePaid ? (
                                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                                                                Paid
                                                            </span>
                                                    ) : (
                                                        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">
                                                                Pending
                                                            </span>
                                                    )}
                                                </td>
                                                <td className="p-3">
                                                    {Number(item.fineAmount || 0) > 0 && !item.finePaid ? (
                                                        <button
                                                            disabled={processingFine === item.id}
                                                            onClick={() => markFineAsPaid(item)}
                                                            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-xs font-semibold"
                                                        >
                                                            {processingFine === item.id ? "Processing..." : "Mark as Paid"}
                                                        </button>
                                                    ) : (
                                                        <span className="text-slate-400">—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}

                                        {borrowings.length === 0 && (
                                            <tr>
                                                <td colSpan="8" className="p-6 text-center text-slate-500">
                                                    No borrowing records found.
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>
                                </div>

                                <p className="text-xs text-slate-500 mt-5">
                                    Note: Mark as Paid manually updates the payment status.
                                    No online payment gateway is integrated.
                                </p>
                            </section>
                        )}

                        {/* RESERVATION MANAGEMENT */}
                        {activeTab === "reservations" && (
                            <section className="bg-white rounded-2xl p-5 md:p-7 shadow-sm">

                                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold">
                                            Manage Reservations
                                        </h2>
                                        <p className="text-slate-500 text-sm mt-1">
                                            View waiting reservations and fulfill them when copies are available.
                                        </p>
                                    </div>

                                    <span className="bg-orange-100 text-orange-700 px-4 py-2 rounded-lg text-sm font-semibold">
                                        {reservations.length} Waiting
                                    </span>
                                </div>

                                {reservations.length === 0 ? (
                                    <div className="text-center py-12">
                                        <CalendarCheck
                                            size={45}
                                            className="mx-auto text-slate-300 mb-3"
                                        />
                                        <h3 className="font-semibold text-lg">
                                            No Waiting Reservations
                                        </h3>
                                        <p className="text-slate-500 text-sm mt-1">
                                            New member reservations will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-slate-50 text-slate-600">
                                            <tr>
                                                <th className="p-3">Reservation ID</th>
                                                <th className="p-3">Member</th>
                                                <th className="p-3">Book</th>
                                                <th className="p-3">Reservation Date</th>
                                                <th className="p-3">Status</th>
                                                <th className="p-3">Action</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {reservations.map(reservation => (
                                                <tr key={reservation.id} className="border-b">
                                                    <td className="p-3 font-medium">
                                                        #{reservation.id}
                                                    </td>
                                                    <td className="p-3">
                                                        {reservation.memberName}
                                                    </td>
                                                    <td className="p-3 font-medium">
                                                        {reservation.bookTitle}
                                                    </td>
                                                    <td className="p-3">
                                                        {formatDate(reservation.reservationDate)}
                                                    </td>
                                                    <td className="p-3">
                                                            <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-semibold">
                                                                {reservation.status}
                                                            </span>
                                                    </td>
                                                    <td className="p-3">
                                                        <button
                                                            disabled={processingReservation === reservation.id}
                                                            onClick={() => fulfillReservation(reservation)}
                                                            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-xs font-semibold"
                                                        >
                                                            {processingReservation === reservation.id
                                                                ? "Processing..."
                                                                : "Fulfill"}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                <p className="text-xs text-slate-500 mt-5">
                                    Note: This list displays waiting reservations only.
                                    Fulfilled and cancelled reservations are not returned by the current admin API.
                                </p>
                            </section>
                        )}

                        {/* CONTACT QUERY MANAGEMENT */}
                        {activeTab === "contact" && (
                            <section className="bg-white rounded-2xl p-5 md:p-7 shadow-sm">

                                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold">
                                            Contact Queries
                                        </h2>
                                        <p className="text-slate-500 text-sm mt-1">
                                            Review and manage messages submitted by library visitors.
                                        </p>
                                    </div>

                                    <div className="flex gap-2 flex-wrap">
                                        <span className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-sm font-semibold">
                                            Total: {contactQueries.length}
                                        </span>

                                        <span className="bg-orange-100 text-orange-700 px-3 py-2 rounded-lg text-sm font-semibold">
                                            Pending: {unresolvedQueries.length}
                                        </span>
                                    </div>
                                </div>

                                {contactQueries.length === 0 ? (
                                    <div className="text-center py-12">
                                        <Mail
                                            size={45}
                                            className="mx-auto text-slate-300 mb-3"
                                        />

                                        <h3 className="font-semibold text-lg">
                                            No Contact Queries
                                        </h3>

                                        <p className="text-slate-500 text-sm mt-1">
                                            Messages submitted through Contact Us will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-slate-50 text-slate-600">
                                            <tr>
                                                <th className="p-3">Name / Email</th>
                                                <th className="p-3">Subject</th>
                                                <th className="p-3">Message</th>
                                                <th className="p-3">Date</th>
                                                <th className="p-3">Status</th>
                                                <th className="p-3">Action</th>
                                            </tr>
                                            </thead>

                                            <tbody>
                                            {contactQueries.map(query => (
                                                <tr key={query.id} className="border-b align-top">

                                                    <td className="p-3">
                                                        <p className="font-semibold">
                                                            {query.name}
                                                        </p>
                                                        <p className="text-slate-500 text-xs mt-1">
                                                            {query.email}
                                                        </p>
                                                    </td>

                                                    <td className="p-3 font-medium">
                                                        {query.subject}
                                                    </td>

                                                    <td className="p-3 min-w-64 max-w-sm">
                                                        <p className="whitespace-pre-wrap break-words">
                                                            {query.message}
                                                        </p>
                                                    </td>

                                                    <td className="p-3 whitespace-nowrap">
                                                        {formatDate(query.createdAt)}
                                                    </td>

                                                    <td className="p-3">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                                                                query.status === "RESOLVED"
                                                                    ? "bg-green-100 text-green-700"
                                                                    : query.status === "IN_PROGRESS"
                                                                        ? "bg-blue-100 text-blue-700"
                                                                        : "bg-orange-100 text-orange-700"
                                                            }`}>
                                                                {query.status?.replace("_", " ")}
                                                            </span>
                                                    </td>

                                                    <td className="p-3">
                                                        <div className="flex flex-col gap-2 min-w-36">

                                                            <select
                                                                value={query.status}
                                                                disabled={processingQuery === query.id}
                                                                onChange={e => updateQueryStatus(
                                                                    query.id,
                                                                    e.target.value
                                                                )}
                                                                className="border rounded-lg p-2 text-xs bg-white disabled:opacity-50"
                                                            >
                                                                <option value="NEW">New</option>
                                                                <option value="IN_PROGRESS">In Progress</option>
                                                                <option value="RESOLVED">Resolved</option>
                                                            </select>

                                                            <button
                                                                disabled={processingQuery === query.id}
                                                                onClick={() => deleteQuery(query)}
                                                                className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-xs font-semibold"
                                                            >
                                                                <Trash2 size={14} />
                                                                Delete
                                                            </button>

                                                        </div>
                                                    </td>

                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>
                        )}

                    </>
                )}
            </div>
        </div>
    );
}

export default AdminDashboard;
