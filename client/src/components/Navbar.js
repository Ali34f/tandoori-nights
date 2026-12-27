import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin, isStaff } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          Royal Masala Kitchen
        </Link>

        <ul className="nav-menu">
          <li className="nav-item">
            <Link 
              to="/" 
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
            >
              Home
            </Link>
          </li>
          
          <li className="nav-item">
            <Link 
              to="/menu" 
              className={`nav-link ${isActive('/menu') ? 'active' : ''}`}
            >
              Menu
            </Link>
          </li>

          {user ? (
            <>
              {(isAdmin || isStaff) && (
                <>
                  <li className="nav-item">
                    <Link 
                      to="/admin/dashboard" 
                      className={`nav-link ${isActive('/admin/dashboard') ? 'active' : ''}`}
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link 
                      to="/admin/menu" 
                      className={`nav-link ${isActive('/admin/menu') ? 'active' : ''}`}
                    >
                      Manage Menu
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link 
                      to="/admin/orders" 
                      className={`nav-link ${isActive('/admin/orders') ? 'active' : ''}`}
                    >
                      Manage Orders
                    </Link>
                  </li>
                </>
              )}
              
              <li className="nav-item">
                <Link 
                  to="/orders" 
                  className={`nav-link ${isActive('/orders') ? 'active' : ''}`}
                >
                  Orders
                </Link>
              </li>

              <li className="nav-item">
                <Link 
                  to="/profile" 
                  className={`nav-link ${isActive('/profile') ? 'active' : ''}`}
                >
                  Profile
                </Link>
              </li>

              <li className="nav-item">
                <Link 
                  to="/cart" 
                  className={`nav-link cart-link ${isActive('/cart') ? 'active' : ''}`}
                >
                  Cart
                  {getCartCount() > 0 && (
                    <span className="cart-badge">{getCartCount()}</span>
                  )}
                </Link>
              </li>

              <li className="nav-item">
                <button 
                  onClick={handleLogout} 
                  className="nav-link logout-btn"
                  aria-label="Logout"
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link 
                  to="/login" 
                  className={`nav-link ${isActive('/login') ? 'active' : ''}`}
                >
                  Login
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  to="/register" 
                  className={`nav-link ${isActive('/register') ? 'active' : ''}`}
                >
                  Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;