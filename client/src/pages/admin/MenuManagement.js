import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { menuAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog'; 
import './MenuManagement.css';

const MenuManagement = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    itemId: null,
    itemName: ''
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'starter',
    imageUrl: '',
    vegetarian: false,
    spiceLevel: 'mild',
    available: true,
  });

  const { isAdmin, isStaff } = useAuth();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const categories = [
    { id: 'all', name: 'All Items' },
    { id: 'starter', name: 'Starters' },
    { id: 'tandoori', name: 'Tandoori' },
    { id: 'main', name: 'Main Course' },
    { id: 'bread', name: 'Breads' },
    { id: 'rice', name: 'Rice' },
    { id: 'dessert', name: 'Desserts' },
    { id: 'drink', name: 'Drinks' }
  ];

  const spiceLevels = ['mild', 'medium', 'hot', 'very hot'];

  useEffect(() => {
    if (!isAdmin && !isStaff) {
      navigate('/');
      return;
    }
    fetchMenuItems();
  }, [isAdmin, isStaff, navigate]);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const response = await menuAPI.getAll();
      setMenuItems(response.data.data);
    } catch (err) {
      console.error('Error fetching menu items:', err);
      error('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingItem) {
        await menuAPI.update(editingItem._id, formData);
        success('Menu item updated successfully!');
      } else {
        await menuAPI.create(formData);
        success('Menu item created successfully!');
      }

      setShowModal(false);
      setEditingItem(null);
      resetForm();
      fetchMenuItems();
    } catch (err) {
      console.error('Error saving menu item:', err);
      error(err.response?.data?.message || 'Failed to save menu item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      imageUrl: item.imageUrl,
      vegetarian: item.vegetarian,
      spiceLevel: item.spiceLevel,
      available: item.available,
    });
    setShowModal(true);
  };

  // UPDATED: Open confirm dialog instead of browser confirm
  const handleDeleteClick = (id, itemName) => {
    setConfirmDialog({
      isOpen: true,
      itemId: id,
      itemName: itemName
    });
  };

  // UPDATED: Actual delete function
  const handleDeleteConfirm = async () => {
    const { itemId, itemName } = confirmDialog;

    try {
      await menuAPI.delete(itemId);
      success(`${itemName} deleted successfully!`);
      fetchMenuItems();
    } catch (err) {
      console.error('Error deleting menu item:', err);
      error('Failed to delete menu item');
    }
  };

  // UPDATED: Close confirm dialog
  const handleDeleteCancel = () => {
    setConfirmDialog({
      isOpen: false,
      itemId: null,
      itemName: ''
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'starter',
      imageUrl: '',
      vegetarian: false,
      spiceLevel: 'mild',
      available: true,
    });
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
    resetForm();
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    total: menuItems.length,
    available: menuItems.filter(item => item.available).length,
    unavailable: menuItems.filter(item => !item.available).length,
    vegetarian: menuItems.filter(item => item.vegetarian).length,
  };

  if (loading) {
    return (
      <div className="page menu-management">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading menu items...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page menu-management">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-content">
            <h1>Menu Management</h1>
            <p className="subtitle">Manage your restaurant's menu items</p>
          </div>
          <button
            className="btn btn-primary btn-add"
            onClick={() => setShowModal(true)}
          >
            Add New Item
          </button>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-content">
              <div className="stat-label">Total Items</div>
              <div className="stat-value">{stats.total}</div>
            </div>
          </div>
          <div className="stat-card stat-available">
            <div className="stat-content">
              <div className="stat-label">Available</div>
              <div className="stat-value">{stats.available}</div>
            </div>
          </div>
          <div className="stat-card stat-unavailable">
            <div className="stat-content">
              <div className="stat-label">Unavailable</div>
              <div className="stat-value">{stats.unavailable}</div>
            </div>
          </div>
          <div className="stat-card stat-vegetarian">
            <div className="stat-content">
              <div className="stat-label">Vegetarian</div>
              <div className="stat-value">{stats.vegetarian}</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search menu items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button 
                className="clear-search"
                onClick={() => setSearchTerm('')}
                type="button"
              >
                Clear
              </button>
            )}
          </div>

          <div className="category-filters">
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`filter-chip ${filterCategory === cat.id ? 'active' : ''}`}
                onClick={() => setFilterCategory(cat.id)}
                type="button"
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length > 0 && (
          <div className="results-info">
            Showing {filteredItems.length} of {menuItems.length} items
          </div>
        )}

        {/* Menu Items Grid */}
        <div className="menu-items-grid">
          {filteredItems.map((item) => (
            <div key={item._id} className="menu-item-card">
              <div className="card-image-wrapper">
                <img 
                  src={item.imageUrl} 
                  alt={item.name}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
                  }}
                />
                {!item.available && (
                  <div className="unavailable-badge">Unavailable</div>
                )}
              </div>
              
              <div className="item-details">
                <div className="item-header">
                  <h3>{item.name}</h3>
                  <span className="item-price">£{item.price.toFixed(2)}</span>
                </div>
                
                <p className="description">{item.description}</p>
                
                <div className="item-tags">
                  <span className="tag tag-category">
                    {item.category}
                  </span>
                  <span className="tag tag-spice">
                    {item.spiceLevel}
                  </span>
                  {item.vegetarian && (
                    <span className="tag tag-veg">
                      Vegetarian
                    </span>
                  )}
                </div>
                
                <div className="item-actions">
                  <button
                    className="btn-action btn-edit"
                    onClick={() => handleEdit(item)}
                    type="button"
                  >
                    Edit
                  </button>
                  <button
                    className="btn-action btn-delete"
                    onClick={() => handleDeleteClick(item._id, item.name)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="no-results">
            <h3>No items found</h3>
            <p>Try adjusting your search or filter</p>
            <button 
              className="btn btn-primary"
              onClick={() => {
                setSearchTerm('');
                setFilterCategory('all');
              }}
              type="button"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Edit/Create Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={handleCloseModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
                  <p className="modal-subtitle">
                    {editingItem ? 'Update the details below' : 'Fill in the details below'}
                  </p>
                </div>
                <button className="close-btn" onClick={handleCloseModal} type="button">
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-content">
                  <div className="form-group">
                    <label htmlFor="name">
                      Item Name <span className="required">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., Butter Chicken"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="description">
                      Description <span className="required">*</span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      rows="3"
                      placeholder="Describe the dish..."
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="price">
                        Price (£) <span className="required">*</span>
                      </label>
                      <input
                        id="price"
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        required
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="category">
                        Category <span className="required">*</span>
                      </label>
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        required
                      >
                        {categories.filter(c => c.id !== 'all').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="imageUrl">
                      Image URL <span className="required">*</span>
                    </label>
                    <input
                      id="imageUrl"
                      type="url"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleInputChange}
                      required
                      placeholder="https://example.com/image.jpg"
                    />
                    {formData.imageUrl && (
                      <div className="image-preview">
                        <img 
                          src={formData.imageUrl} 
                          alt="Preview"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/400x300?text=Invalid+URL';
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="spiceLevel">
                        Spice Level <span className="required">*</span>
                      </label>
                      <select
                        id="spiceLevel"
                        name="spiceLevel"
                        value={formData.spiceLevel}
                        onChange={handleInputChange}
                        required
                      >
                        {spiceLevels.map((level) => (
                          <option key={level} value={level}>
                            {level.charAt(0).toUpperCase() + level.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Options</label>
                      <div className="checkbox-group">
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            name="vegetarian"
                            checked={formData.vegetarian}
                            onChange={handleInputChange}
                          />
                          <span className="checkbox-text">Vegetarian</span>
                        </label>

                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            name="available"
                            checked={formData.available}
                            onChange={handleInputChange}
                          />
                          <span className="checkbox-text">Available</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCloseModal}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingItem ? 'Update Item' : 'Create Item'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/*Custom Confirm Dialog */}
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          title="Delete Menu Item"
          message={`Are you sure you want to delete "${confirmDialog.itemName}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
        />
      </div>
    </div>
  );
};

export default MenuManagement;