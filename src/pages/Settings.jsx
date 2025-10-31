import Navbar from "../components/Navbar.jsx";

export default function Settings() {
    return (
        <>
            <Navbar isAuthed />
            <main style={{ padding: 24 }}><h1>Settings</h1></main>
        </>
    );
}