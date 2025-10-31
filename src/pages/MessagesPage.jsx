import Navbar from "../components/Navbar.jsx";

export default function MessagesPage() {
    return (
        <>
            <Navbar isAuthed />
            <main style={{ padding: 24 }}><h1>Messages</h1></main>
        </>
    );
}