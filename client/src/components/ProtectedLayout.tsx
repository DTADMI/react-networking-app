import { ReactNode } from 'react';
import RequireAuth from "./RequireAuth";
import PropTypes from 'prop-types';
import Navbar from "./Navbar";

interface ProtectedLayoutProps {
    children: ReactNode;
}

ProtectedLayout.propTypes = {
    children: PropTypes.node.isRequired
};

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
    return (
        <RequireAuth>
            <Navbar isAuthed />
            {children}
        </RequireAuth>
    );
}