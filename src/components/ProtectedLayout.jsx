import RequireAuth from "./RequireAuth";
import PropTypes from 'prop-types';

function ProtectedLayout({ children }) {
    return (
        <RequireAuth>
            {children}
        </RequireAuth>
    );
}

ProtectedLayout.propTypes = {
    children: PropTypes.node.isRequired
};

export default ProtectedLayout;