import { Link, useNavigate, useLocation } from 'react-router-dom';

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const isActive = (path) => {
        return location.pathname === path ? 'active' : '';
    };

    return (
        <header className="header">
            <div style={{ display: 'flex', alignItems: 'center' }}>
                <h2 style={{ color: 'var(--primary-color)', marginRight: '2rem' }}>LibManager</h2>
                <nav>
                    <Link to="/users" className={`nav-link ${isActive('/users')}`}>Utilisateurs</Link>
                    <Link to="/books" className={`nav-link ${isActive('/books')}`}>Livres</Link>
                    <Link to="/loans" className={`nav-link ${isActive('/loans')}`}>Prêts</Link>
                </nav>
            </div>
            <div>
                <button onClick={handleLogout} className="btn btn-secondary">
                    Déconnexion
                </button>
            </div>
        </header>
    );
};

export default Header;
