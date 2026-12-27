import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { menuAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext'; 
import './Menu.css';

const Menu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpiceLevel, setSelectedSpiceLevel] = useState('all');
  const [vegetarianOnly, setVegetarianOnly] = useState(false);
  const [addingToCart, setAddingToCart] = useState(null);
  
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { success, error: showError } = useToast(); // Add this
  const navigate = useNavigate();

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'starter', label: 'Starters' },
    { id: 'tandoori', label: 'Tandoori' },
    { id: 'main', label: 'Main Course' },
    { id: 'bread', label: 'Breads' },
    { id: 'rice', label: 'Rice' },
    { id: 'dessert', label: 'Desserts' },
    { id: 'drink', label: 'Drinks' }
  ];

  const spiceLevels = [
    { id: 'all', label: 'All Spice Levels' },
    { id: 'mild', label: 'Mild' },
    { id: 'medium', label: 'Medium' },
    { id: 'hot', label: 'Hot' },
    { id: 'very hot', label: 'Very Hot' }
  ];

  const fetchMenuItems = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await menuAPI.getAll();
      setMenuItems(response.data.data);
    } catch (err) {
      setError('Failed to load menu items');
      showError('Failed to load menu items. Please try again.');
      console.error('Error fetching menu:', err);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchMenuItems();
  }, [fetchMenuItems]);

  const handleAddToCart = async (item) => {
    if (!isAuthenticated) {
      showError('Please login to add items to cart'); // Changed
      setTimeout(() => {
        navigate('/login');
      }, 1500);
      return;
    }

    setAddingToCart(item._id);
    
    try {
      await addToCart(item);
      success(`${item.name} added to cart!`); // Changed
      
      setTimeout(() => {
        setAddingToCart(null);
      }, 600);
    } catch (err) {
      console.error('Error adding to cart:', err);
      showError('Failed to add item to cart'); // Changed
      setAddingToCart(null);
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpice = selectedSpiceLevel === 'all' || item.spiceLevel === selectedSpiceLevel;
    const matchesVeg = !vegetarianOnly || item.vegetarian;
    
    return matchesCategory && matchesSearch && matchesSpice && matchesVeg;
  });

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearchTerm('');
    setSelectedSpiceLevel('all');
    setVegetarianOnly(false);
  };

  if (loading) {
    return (
      <div className="page menu-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading delicious food...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page menu-page">
        <div className="container">
          <div className="error-container">
            <div className="error-icon">⚠️</div>
            <h2>Oops! Something went wrong</h2>
            <p className="error-message">{error}</p>
            <button onClick={fetchMenuItems} className="btn btn-primary">
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page menu-page">
      <div className="container">
        <div className="menu-header">
          <h1>Our Menu</h1>
          <p className="menu-subtitle">
            Discover authentic Indian flavors • {menuItems.length} delicious dishes
          </p>
        </div>
        
        <div className="menu-controls">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search for dishes..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                className="clear-search"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="filter-section">
            <label className="filter-label">Categories:</label>
            <div className="category-filters">
              {categories.map(category => (
                <button
                  key={category.id}
                  className={`filter-btn ${selectedCategory === category.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          <div className="additional-filters">
            <div className="filter-group">
              <label className="filter-label">Spice Level:</label>
              <select 
                className="spice-select"
                value={selectedSpiceLevel}
                onChange={(e) => setSelectedSpiceLevel(e.target.value)}
              >
                {spiceLevels.map(level => (
                  <option key={level.id} value={level.id}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="vegetarian-toggle">
              <input
                type="checkbox"
                checked={vegetarianOnly}
                onChange={(e) => setVegetarianOnly(e.target.checked)}
              />
              <span className="toggle-label">Vegetarian Only</span>
            </label>

            {(selectedCategory !== 'all' || searchTerm || selectedSpiceLevel !== 'all' || vegetarianOnly) && (
              <button className="clear-filters-btn" onClick={clearFilters}>
                <span>✕</span> Clear All Filters
              </button>
            )}
          </div>
        </div>

        {filteredItems.length > 0 && (
          <div className="results-info">
            Showing {filteredItems.length} {filteredItems.length === 1 ? 'dish' : 'dishes'}
          </div>
        )}

        <div className="menu-grid">
          {filteredItems.map(item => (
            <div key={item._id} className="menu-card">
              <div className="menu-card-image">
                <img 
                  src={item.imageUrl} 
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
                  }}
                />
                
                <div className="badges">
                  {item.vegetarian && (
                    <span className="badge veg" title="Vegetarian">Veg</span>
                  )}
                  <span 
                    className={`badge spice spice-${item.spiceLevel.replace(' ', '-')}`}
                    title={`Spice Level: ${item.spiceLevel}`}
                  >
                    {item.spiceLevel}
                  </span>
                </div>

                {!item.available && (
                  <div className="unavailable-overlay">
                    <span>Currently Unavailable</span>
                  </div>
                )}
              </div>
              
              <div className="menu-card-content">
                <div className="card-header">
                  <h3>{item.name}</h3>
                  <span className="category-tag">{item.category}</span>
                </div>
                
                <p className="description">{item.description}</p>
                
                <div className="menu-card-footer">
                  <span className="price">£{item.price.toFixed(2)}</span>
                  <button 
                    className={`btn btn-add-to-cart ${addingToCart === item._id ? 'adding' : ''}`}
                    onClick={() => handleAddToCart(item)}
                    disabled={!item.available || addingToCart === item._id}
                  >
                    {addingToCart === item._id ? (
                      <>
                        <span className="btn-spinner"></span>
                        Adding...
                      </>
                    ) : (
                      'Add to Cart'
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>No dishes found</h3>
            <p>Try adjusting your filters or search terms</p>
            <button className="btn btn-primary" onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;