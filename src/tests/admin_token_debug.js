/**
 * Admin Token Debugging Script
 * 
 * This script helps debug issues related to admin authentication tokens
 * by checking token presence, format, and making a test API call.
 */

// Check if admin token exists in localStorage
const checkAdminToken = () => {
  const adminToken = localStorage.getItem('admin_token');
  
  console.log('📊 Admin Token Debug Report:');
  
  if (!adminToken) {
    console.error('❌ No admin_token found in localStorage');
    return {
      exists: false,
      valid: false,
      message: 'No admin_token found in localStorage'
    };
  }
  
  console.log('✅ Found admin_token in localStorage');
  console.log('Token preview:', `${adminToken.substring(0, 25)}...`);
  
  // Check if token looks like JWT format (xxx.yyy.zzz)
  const jwtPattern = /^[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.[A-Za-z0-9-_.+/=]*$/;
  const isJwtFormat = jwtPattern.test(adminToken);
  
  if (!isJwtFormat) {
    console.warn('⚠️ Admin token does not match JWT format');
  } else {
    console.log('✅ Admin token appears to be in JWT format');
  }
  
  // Check if token is wrapped in quotes (common issue)
  if (adminToken.startsWith('"') && adminToken.endsWith('"')) {
    console.error('❌ Admin token is wrapped in quotes, which may cause auth issues');
  }
  
  return {
    exists: true,
    valid: isJwtFormat,
    hasQuotes: adminToken.startsWith('"') && adminToken.endsWith('"'),
    token: adminToken,
    message: isJwtFormat ? 'Admin token exists and is valid format' : 'Admin token exists but format is invalid'
  };
};

// Parse and validate JWT token
const parseJwt = (token) => {
  try {
    // Remove quotes if present
    if (token.startsWith('"') && token.endsWith('"')) {
      token = token.slice(1, -1);
    }
    
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Failed to parse JWT:', e);
    return null;
  }
};

// Check token validity and expiration
const checkTokenValidity = async (token) => {
  if (!token) {
    return {
      valid: false,
      error: 'No token provided'
    };
  }
  
  // Remove quotes if present
  if (token.startsWith('"') && token.endsWith('"')) {
    token = token.slice(1, -1);
  }
  
  // Check JWT format
  const jwtPattern = /^[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.[A-Za-z0-9-_.+/=]*$/;
  if (!jwtPattern.test(token)) {
    return {
      valid: false,
      error: 'Token is not in valid JWT format'
    };
  }
  
  // Parse the token
  const payload = parseJwt(token);
  if (!payload) {
    return {
      valid: false,
      error: 'Could not parse token payload'
    };
  }
  
  // Check expiration
  const now = Math.floor(Date.now() / 1000);
  const isExpired = payload.exp && payload.exp < now;
  
  // Format expiration time
  let expiresIn = null;
  let expiresAt = null;
  
  if (payload.exp) {
    const expirationDate = new Date(payload.exp * 1000);
    expiresAt = expirationDate.toLocaleString();
    
    const secondsRemaining = payload.exp - now;
    if (secondsRemaining > 0) {
      if (secondsRemaining < 60) {
        expiresIn = `${secondsRemaining}s`;
      } else if (secondsRemaining < 3600) {
        expiresIn = `${Math.floor(secondsRemaining / 60)}m`;
      } else if (secondsRemaining < 86400) {
        expiresIn = `${Math.floor(secondsRemaining / 3600)}h`;
      } else {
        expiresIn = `${Math.floor(secondsRemaining / 86400)}d`;
      }
    }
  }
  
  // Check if it has required roles or claims
  const hasAdminRole = 
    payload.role === 'admin' || 
    (payload.roles && payload.roles.includes('admin')) ||
    payload.is_admin === true ||
    payload.isAdmin === true;
  
  return {
    valid: !isExpired && hasAdminRole,
    error: isExpired ? 'Token has expired' : !hasAdminRole ? 'Token does not have admin role' : null,
    expiresAt,
    expiresIn,
    isExpired,
    hasAdminRole,
    payload,
    issuedAt: payload.iat ? new Date(payload.iat * 1000).toLocaleString() : null
  };
};

// Test API connection with current token
const testAdminApi = async () => {
  const tokenInfo = checkAdminToken();
  
  if (!tokenInfo.exists) {
    console.error('Cannot test API without admin token');
    return {
      success: false,
      message: 'No admin token available'
    };
  }
  
  try {
    // Create API config with token
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${tokenInfo.hasQuotes ? tokenInfo.token.slice(1, -1) : tokenInfo.token}`
    };
    
    console.log('Testing admin API connection with token...');
    
    // Make test request
    const response = await fetch('http://127.0.0.1:8000/api/admin/orders/paginated/?page=1&page_size=10', {
      method: 'GET',
      headers: headers
    });
    
    const status = response.status;
    console.log(`API Response Status: ${status}`);
    
    if (status === 200) {
      console.log('✅ API connection successful with current token');
      const data = await response.json();
      console.log('Response data preview:', data);
      return {
        success: true,
        status,
        data,
        message: 'API connection successful'
      };
    } else if (status === 401) {
      console.error('❌ API returned unauthorized (401) - token is invalid or expired');
      return {
        success: false,
        status,
        message: 'API returned unauthorized - token is invalid or expired'
      };
    } else {
      console.error(`❌ API returned unexpected status: ${status}`);
      return {
        success: false,
        status,
        message: `API returned unexpected status: ${status}`
      };
    }
  } catch (error) {
    console.error('❌ API test failed with error:', error.message);
    return {
      success: false,
      error: error.message,
      message: `API test failed: ${error.message}`
    };
  }
};

// Test API connection with a specific token and endpoint
const testApiConnection = async (token, endpoint = '/api/admin/orders/paginated/') => {
  if (!token) {
    return {
      success: false,
      error: 'No token provided',
      message: 'Cannot test API without token'
    };
  }
  
  // Remove quotes if present
  if (token.startsWith('"') && token.endsWith('"')) {
    token = token.slice(1, -1);
  }
  
  try {
    // Create API config with token
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    // Make test request
    const apiUrl = endpoint.startsWith('http') 
      ? endpoint 
      : `http://127.0.0.1:8000${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
      
    console.log(`Testing API connection to: ${apiUrl}`);
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: headers
    });
    
    const status = response.status;
    
    let data;
    try {
      data = await response.json();
    } catch {
      // If parsing JSON fails, get the response as text
      data = await response.text();
    }
    
    return {
      success: status >= 200 && status < 300,
      status,
      data,
      message: `API returned status: ${status}`
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: `API test failed: ${error.message}`
    };
  }
};

// Create a fake admin token for testing if needed
const createTestAdminToken = () => {
  const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0LWFkbWluIiwibmFtZSI6IlRlc3QgQWRtaW4iLCJpYXQiOjE2OTM0NTY3ODksImV4cCI6MTc5MzQ2MDM4OX0.dGVzdC1zZWNyZXQta2V5';
  localStorage.setItem('admin_token', fakeToken);
  console.log('⚠️ Created test admin token for debugging');
  
  // Also set a test admin user
  localStorage.setItem('admin_user', JSON.stringify({
    id: 'test-admin-id',
    email: 'test@example.com',
    name: 'Test Admin',
    role: 'admin'
  }));
  
  return fakeToken;
};

// Fix a wrapped token (removing quotes)
const fixWrappedToken = () => {
  const token = localStorage.getItem('admin_token');
  
  if (token && token.startsWith('"') && token.endsWith('"')) {
    const fixedToken = token.slice(1, -1);
    localStorage.setItem('admin_token', fixedToken);
    console.log('🔧 Fixed wrapped admin token by removing quotes');
    return fixedToken;
  }
  
  console.log('ℹ️ Admin token is not wrapped in quotes, no fix needed');
  return token;
};

// Execute the debug tests
const runAdminTokenDebug = async () => {
  console.group('🔒 ADMIN TOKEN DEBUGGING');
  
  // Check token
  const tokenInfo = checkAdminToken();
  
  // Fix wrapped token if needed
  if (tokenInfo.exists && tokenInfo.hasQuotes) {
    fixWrappedToken();
  }
  
  // Test API connection
  const apiTest = await testAdminApi();
  
  console.log('📊 Admin Token Debug Results:');
  console.table({
    'Token Exists': tokenInfo.exists ? '✅ Yes' : '❌ No',
    'Token Format': tokenInfo.valid ? '✅ Valid' : '❌ Invalid',
    'Has Quote Wrapping': tokenInfo.hasQuotes ? '❌ Yes (Issue)' : '✅ No',
    'API Connection': apiTest.success ? '✅ Success' : '❌ Failed',
    'API Status': apiTest.status || 'N/A',
    'Message': apiTest.message
  });
  
  console.groupEnd();
  
  return {
    tokenInfo,
    apiTest
  };
};

// Run all tests when script is loaded
runAdminTokenDebug();

export { 
  checkAdminToken,
  testAdminApi,
  createTestAdminToken,
  fixWrappedToken,
  runAdminTokenDebug,
  checkTokenValidity,
  parseJwt,
  testApiConnection
};
