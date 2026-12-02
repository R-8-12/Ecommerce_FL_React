import React, { useState, useEffect } from 'react';
import { FiShield, FiShieldOff, FiRefreshCw } from 'react-icons/fi';
import { useAdminAuthStore } from '../../store/Admin/useAdminAuth';
import { checkTokenValidity } from '../../tests/admin_token_debug';

const AdminTokenIndicator = () => {
  const { token, isAuthenticated } = useAdminAuthStore();
  const [tokenStatus, setTokenStatus] = useState({
    valid: false,
    expiresIn: null,
    checking: true
  });
  
  useEffect(() => {
    checkAdminToken();
    
    // Check token status every 5 minutes
    const interval = setInterval(() => {
      checkAdminToken();
    }, 300000); // 5 minutes
    
    return () => clearInterval(interval);
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  
  const checkAdminToken = async () => {
    setTokenStatus(prev => ({ ...prev, checking: true }));
    
    if (!token) {
      setTokenStatus({
        valid: false,
        expiresIn: null,
        checking: false
      });
      return;
    }
    
    try {
      const result = await checkTokenValidity(token);
      setTokenStatus({
        valid: result.valid,
        expiresIn: result.expiresIn,
        checking: false
      });
    } catch (error) {
      setTokenStatus({
        valid: false,
        expiresIn: null,
        checking: false,
        error: error.message
      });
    }
  };
  
  if (!process.env.NODE_ENV === 'development') {
    return null; // Only show in development mode
  }
  
  const getStatusColor = () => {
    if (tokenStatus.checking) return 'text-gray-400';
    if (!isAuthenticated || !token) return 'text-red-500';
    if (!tokenStatus.valid) return 'text-orange-500';
    return 'text-green-500';
  };
  
  const getStatusText = () => {
    if (tokenStatus.checking) return 'Checking...';
    if (!isAuthenticated || !token) return 'Not Authenticated';
    if (!tokenStatus.valid) return 'Invalid Token';
    return `Valid (${tokenStatus.expiresIn})`;
  };
  
  return (
    <div className="flex items-center space-x-2 px-3 py-1 rounded border bg-opacity-10"
      style={{
        backgroundColor: tokenStatus.valid ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
        borderColor: tokenStatus.valid ? 'var(--success-color)' : 'var(--error-color)'
      }}
    >
      {tokenStatus.checking ? (
        <FiRefreshCw className="animate-spin" size={16} />
      ) : tokenStatus.valid ? (
        <FiShield size={16} className={getStatusColor()} />
      ) : (
        <FiShieldOff size={16} className={getStatusColor()} />
      )}
      
      <span className="text-xs font-medium">
        {getStatusText()}
      </span>
      
      <button
        onClick={checkAdminToken}
        className="text-xs hover:opacity-80 transition-opacity"
        title="Refresh token status"
      >
        <FiRefreshCw size={12} />
      </button>
    </div>
  );
};

export default AdminTokenIndicator;
