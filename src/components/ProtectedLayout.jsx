import RequireAuth from "./RequireAuth";
import Navbar from "./Navbar";
import PropTypes from 'prop-types';

function ProtectedLayout({ children }) {
    return (
        <RequireAuth>
            <Navbar />
            {children}
        </RequireAuth>
    );
}

ProtectedLayout.propTypes = {
    children: PropTypes.node.isRequired
};

export default ProtectedLayout;