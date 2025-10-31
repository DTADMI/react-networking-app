// Moved outside of Navbar component
import {NavLink} from "react-router-dom";
import PropTypes from "prop-types";

function ProtectedLinks({ links }) {
    return (
        <ul className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
            {links.map((link) => (
                <li key={link.to}>
                    <NavLink
                        to={link.to}
                        className={({isActive}) =>
                            `px-2 py-1 rounded ${isActive ? 'text-royal-gold' : 'text-inherit'}`
                        }
                    >
                        {link.text}
                    </NavLink>
                </li>
            ))}
        </ul>
    );
}

ProtectedLinks.propTypes = {
    links: PropTypes.arrayOf(
        PropTypes.shape({
            to: PropTypes.string.isRequired,
            text: PropTypes.string.isRequired
        })
    ).isRequired
};

export default ProtectedLinks;