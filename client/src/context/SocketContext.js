import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { success, info } = useToast();

  const socketRef = useRef(null);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (authLoading) return;

    // Clean up connection if user logs out
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
      }
      hasInitialized.current = false;
      return;
    }

    // Prevent duplicate connections
    if (hasInitialized.current && socketRef.current?.connected) {
      return;
    }

    hasInitialized.current = true;

    const serverUrl = process.env.REACT_APP_API_URL || 'http://localhost:5001';
    
    const newSocket = io(serverUrl, {
      auth: {
        token: localStorage.getItem('token'),
        userId: user._id
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      timeout: 10000,
      autoConnect: true
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      setConnectionError(null);
      newSocket.emit('user_connected', user._id);
    });

    newSocket.on('connection_confirmed', () => {});

    newSocket.on('connect_error', (error) => {
      setConnectionError(error.message);
      setIsConnected(false);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('reconnect', () => {
      setIsConnected(true);
      newSocket.emit('user_connected', user._id);
    });

    newSocket.on('reconnect_attempt', () => {});

    newSocket.on('reconnect_error', () => {});

    newSocket.on('reconnect_failed', () => {
      setIsConnected(false);
    });

    // Show notifications to staff when new orders come in (but not for their own orders)
    newSocket.on('new_order_notification', (data) => {
      if ((user.role === 'admin' || user.role === 'staff') && data.userId !== user._id) {
        success(`New order ${data.orderNumber || 'received'} from ${data.customerName}!`);
      }
    });

    // Notify customers when their order status changes
    newSocket.on('order_status_update', (data) => {
      if (data.userId && data.userId.toString() === user._id.toString()) {
        info(`Order ${data.orderNumber || 'status'} updated to ${data.status}`);
      }
    });

    socketRef.current = newSocket;

    return () => {
      if (socketRef.current) {
        socketRef.current.off('connect');
        socketRef.current.off('connection_confirmed');
        socketRef.current.off('connect_error');
        socketRef.current.off('disconnect');
        socketRef.current.off('reconnect');
        socketRef.current.off('reconnect_attempt');
        socketRef.current.off('reconnect_error');
        socketRef.current.off('reconnect_failed');
        socketRef.current.off('new_order_notification');
        socketRef.current.off('order_status_update');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setIsConnected(false);
      hasInitialized.current = false;
    };
  }, [authLoading, isAuthenticated, user, success, info]);

  const emitOrderPlaced = useCallback((orderData) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('order_placed', orderData);
      return true;
    }
    return false;
  }, [isConnected]);

  const emitStatusUpdate = useCallback((orderData) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('status_updated', orderData);
      return true;
    }
    return false;
  }, [isConnected]);

  const value = {
    socket: socketRef.current,
    isConnected,
    connectionError,
    emitOrderPlaced,
    emitStatusUpdate
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};