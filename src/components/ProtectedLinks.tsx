import { NavLink } from "react-router-dom";

interface Link {
    to: string;
    text: string;
}

interface ProtectedLinksProps {
    links: Link[];
}

export default function ProtectedLinks({ links }: ProtectedLinksProps) {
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
