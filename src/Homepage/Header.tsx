import { Link, NavLink } from "react-router";

function Header() {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Glavna navigacija">
        <Link className="site-brand" to="/">Inclu<span>Work</span></Link>
        <div className="site-links">
          <NavLink to="/feed">Zajednica</NavLink>
          <NavLink to="/about">O nama</NavLink>
          <NavLink to="/support">Podrška</NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Header;
