import Navbar from "../components/Navbar.jsx";

export default function FeedPage() {
    return (
        <>
            <Navbar isAuthed />
            <main style={{ padding: 24 }}><h1>Feed</h1></main>
        </>
    );
}