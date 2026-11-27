import { Link, NavLink } from "react-router-dom";
import { Code2, LayoutDashboard, Home, Sparkles } from "lucide-react";

function Navbar() {
    return (
        <nav className="navbar">
            <Link to="/" className="logo">
                <div className="logo-icon">
                    <Code2 size={23} />
                </div>

                <span>AI-CodTest<span className="accent">Generator</span></span>
            </Link>

            <div className="nav-links">
                <NavLink to="/" end>
                <Home size={17} />
                Home
                </NavLink>

                <NavLink to="/workspace">
                <Code2 size={17} />
                Workspace
                </NavLink>

                <NavLink to="/dashboard">
                    <LayoutDashboard size={17} />
                    Dashboard
                </NavLink>
            </div>

            <div className="nav-right">
                <span className="ai-status">
                    <Sparkles size={15} />
                    AI Powered
                </span>
            </div>
        </nav>
    );
}

export default Navbar;