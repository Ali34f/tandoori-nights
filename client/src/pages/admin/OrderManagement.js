import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useSocket } from '../../context/SocketContext';
import { orderAPI } from '../../services/api';
import './OrderManagement.css';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [updating, setUpdating] = useState(null);

  const { isAdmin, isStaff, loading: authLoading } = useAuth();
  const { success, error } = useToast();
  const { socket, isConnected } = useSocket();
  const navigate = useNavigate();

  // Use ref to track if component is authorized and ready to fetch
  const isAuthorizedRef = useRef(false);

  const statuses = [
    'all',
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'out_for_delivery',
    'delivered',
    'cancelled',
  ];

  const orderTypes = ['all', 'delivery', 'takeaway'];

  // Fetch orders function - simple and stable
  const fetchOrders = useCallback(async (silentFail = false) => {
    // Check ref first - if not authorized yet, skip
    if (!isAuthorizedRef.current) {
      console.log('[OrderManagement] Skip fetch - not authorized yet (ref check)');
      return;
    }

    try {
      setLoading(true);
      console.log('[OrderManagement] Fetching all orders...');
      console.log('[OrderManagement] Token:', localStorage.getItem('token') ? 'Present' : 'Missing');
      const response = await orderAPI.getAll();
      console.log('[OrderManagement] Response:', response);
      console.log('[OrderManagement] Got', response.data.data?.length || 0, 'orders');
      setOrders(response.data.data || []);
    } catch (err) {
      console.error('[OrderManagement] Full error:', err);
      console.error('[OrderManagement] Error response:', err.response);
      console.error('[OrderManagement] Error status:', err.response?.status);
      console.error('[OrderManagement] Error data:', err.response?.data);

      // Only show error toast if not a silent fail (background refresh)
      if (!silentFail) {
        error(err.response?.data?.message || 'Failed to load orders');
      } else {
        console.log('[OrderManagement] Silent fail - not showing error toast');
      }
    } finally {
      setLoading(false);
    }
  }, [error]);

  // Initial fetch on mount
  useEffect(() => {
    console.log('[OrderManagement] Mount effect - authLoading:', authLoading, 'isAdmin:', isAdmin, 'isStaff:', isStaff);

    // Wait for auth to finish loading
    if (authLoading) {
      console.log('[OrderManagement] Still loading auth, waiting...');
      isAuthorizedRef.current = false;
      return;
    }

    // Check authorization after auth is loaded
    if (!isAdmin && !isStaff) {
      console.log('[OrderManagement] Not authorized, redirecting to home');
      isAuthorizedRef.current = false;
      navigate('/');
      return;
    }

    console.log('[OrderManagement] Authorized! Setting ref and fetching orders...');
    isAuthorizedRef.current = true;
    fetchOrders();
  }, [authLoading, isAdmin, isStaff, navigate, fetchOrders]);

  // WebSocket listeners - ONLY for refreshing data (notifications handled globally in SocketContext)
  useEffect(() => {
    if (!socket || !isConnected) {
      console.log('[OrderManagement] Socket not ready - socket:', !!socket, 'isConnected:', isConnected);
      return;
    }

    console.log('[OrderManagement] Setting up WebSocket listeners...');

    const handleRefresh = (data) => {
      console.log('[OrderManagement] WebSocket refresh event received:', data);
      console.log('[OrderManagement] Calling fetchOrders to refresh list...');
      // Refresh immediately without showing errors
      fetchOrders(true);
    };

    // Listen for all order-related events to refresh the list
    socket.on('new_order_notification', handleRefresh);
    socket.on('order_list_refresh', handleRefresh);
    socket.on('order_status_update', handleRefresh);

    console.log('[OrderManagement] WebSocket listeners attached successfully');

    return () => {
      console.log('[OrderManagement] Cleaning up WebSocket listeners');
      socket.off('new_order_notification', handleRefresh);
      socket.off('order_list_refresh', handleRefresh);
      socket.off('order_status_update', handleRefresh);
    };
  }, [socket, isConnected, fetchOrders]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    const order = orders.find(o => o._id === orderId);
    if (!order) return;

    try {
      setUpdating(orderId);
      console.log('[OrderManagement] Updating order:', orderId, 'to status:', newStatus);

      const response = await orderAPI.updateStatus(orderId, newStatus);
      console.log('[OrderManagement] Update response:', response);

      success('Order status updated successfully');

      // Immediately refresh the list
      fetchOrders();
    } catch (err) {
      console.error('[OrderManagement] Update error:', err);
      console.error('[OrderManagement] Error response:', err.response);
      console.error('[OrderManagement] Error data:', err.response?.data);
      error(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      confirmed: '#3b82f6',
      preparing: '#8b5cf6',
      ready: '#10b981',
      out_for_delivery: '#06b6d4',
      delivered: '#059669',
      cancelled: '#ef4444',
    };
    return colors[status] || '#6b7280';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatStatusText = (status) => {
    return status
      .replace(/_/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesType = filterType === 'all' || order.orderType === filterType;
    return matchesStatus && matchesType;
  });

  if (authLoading || loading) {
    return (
      <div className="page order-management">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading{authLoading ? ' authentication...' : ' orders...'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page order-management">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <h1>Order Management</h1>
            <p className="subtitle">Manage customer orders and update their status</p>
          </div>
          <div className="connection-status">
            <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
              ● {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>

        <div className="filters-section">
          <div className="filter-group">
            <label>Status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status === 'all' ? 'All Statuses' : formatStatusText(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Type:</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              {orderTypes.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="results-info">
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        </div>

        <div className="orders-list">
          {filteredOrders.length === 0 ? (
            <div className="no-results">
              <h3>No orders found</h3>
              <p>Try adjusting your filters</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <div className="order-info-header">
                    <h3>Order #{order.orderNumber || order._id.slice(-8).toUpperCase()}</h3>
                    <p className="order-date">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="order-actions">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                      className="status-select"
                      style={{ background: getStatusColor(order.status) }}
                      disabled={updating === order._id}
                    >
                      {statuses
                        .filter((s) => s !== 'all')
                        .map((status) => (
                          <option key={status} value={status}>
                            {formatStatusText(status)}
                          </option>
                        ))}
                    </select>
                    {updating === order._id && (
                      <span className="updating-indicator">Updating...</span>
                    )}
                  </div>
                </div>

                <div className="customer-info">
                  <h4>Customer Details</h4>
                  <div className="customer-details">
                    <p>
                      <strong>Name:</strong> {order.user?.name || 'Unknown'}
                    </p>
                    <p>
                      <strong>Email:</strong> {order.user?.email || 'N/A'}
                    </p>
                    <p>
                      <strong>Phone:</strong> {order.user?.phone || 'N/A'}
                    </p>
                    <p>
                      <strong>Type:</strong>{' '}
                      {order.orderType.charAt(0).toUpperCase() + order.orderType.slice(1)}
                    </p>
                  </div>
                  {order.orderType === 'delivery' && order.deliveryAddress && (
                    <div className="delivery-address">
                      <p className="address-label">
                        <strong>Delivery Address:</strong>
                      </p>
                      <p className="address-text">
                        {order.deliveryAddress.street}, {order.deliveryAddress.city},{' '}
                        {order.deliveryAddress.postcode}
                      </p>
                      {order.deliveryAddress.instructions && (
                        <p className="address-instructions">
                          <strong>Instructions:</strong> {order.deliveryAddress.instructions}
                        </p>
                      )}
                    </div>
                  )}
                  {order.orderType === 'takeaway' && order.takeawayInfo && (
                    <div className="takeaway-info">
                      <p className="address-label">
                        <strong>Pickup Information:</strong>
                      </p>
                      <p>
                        <strong>Name:</strong> {order.takeawayInfo.name}
                      </p>
                      <p>
                        <strong>Phone:</strong> {order.takeawayInfo.phone}
                      </p>
                    </div>
                  )}
                </div>

                <div className="order-items">
                  <h4>Order Items</h4>
                  {order.items && order.items.map((item, index) => (
                    <div key={index} className="order-item">
                      <div className="order-item-details">
                        <span className="item-name">
                          {item.menuItem?.name || item.name || 'Item'} × {item.quantity}
                        </span>
                        <span className="item-unit-price">
                          £{(item.menuItem?.price || item.price || 0).toFixed(2)} each
                        </span>
                      </div>
                      <span className="item-price">
                        £{((item.menuItem?.price || item.price || 0) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <div className="payment-info">
                    <p>
                      <strong>Payment:</strong> {order.paymentMethod || 'Cash'}
                    </p>
                    <p>
                      <strong>Status:</strong>{' '}
                      <span
                        className="payment-status"
                        style={{
                          color:
                            order.paymentStatus === 'paid'
                              ? '#10b981'
                              : order.paymentStatus === 'failed'
                              ? '#ef4444'
                              : '#f59e0b',
                        }}
                      >
                        {(order.paymentStatus || 'pending').toUpperCase()}
                      </span>
                    </p>
                  </div>
                  <div className="order-total">
                    <span>Total:</span>
                    <strong>£{(order.totalAmount || 0).toFixed(2)}</strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;