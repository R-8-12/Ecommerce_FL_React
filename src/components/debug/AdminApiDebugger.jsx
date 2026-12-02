import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAdminAuthStore } from "../../store/Admin/useAdminAuth";
import { checkTokenValidity, testApiConnection } from "../../tests/admin_token_debug";

const AdminApiDebugger = () => {
  const { token } = useAdminAuthStore();
  const [tokenInfo, setTokenInfo] = useState(null);
  const [apiTestResult, setApiTestResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [testEndpoint, setTestEndpoint] = useState("/api/admin/orders/paginated/");

  useEffect(() => {
    // Check token validity on component mount
    if (token) {
      analyzeToken(token);
    }
  }, [token]);

  const analyzeToken = async (token) => {
    try {
      const result = await checkTokenValidity(token);
      setTokenInfo(result);
    } catch (error) {
      setTokenInfo({
        valid: false,
        error: error.message,
        details: "Failed to analyze token"
      });
    }
  };

  const runApiTest = async () => {
    setIsLoading(true);
    try {
      const result = await testApiConnection(token, testEndpoint);
      setApiTestResult(result);
    } catch (error) {
      setApiTestResult({
        success: false,
        status: "Error",
        error: error.message,
        response: null
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Custom function to make a direct API call
  const makeDirectApiCall = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(testEndpoint, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      setApiTestResult({
        success: true,
        status: response.status,
        data: response.data,
        headers: response.headers
      });
    } catch (error) {
      setApiTestResult({
        success: false,
        status: error.response?.status || "Error",
        error: error.message,
        response: error.response?.data
      });
    } finally {
      setIsLoading(false);
    }
  };

  const tokenStatusColor = tokenInfo?.valid ? "bg-green-100 border-green-500" : "bg-red-100 border-red-500";
  const apiStatusColor = apiTestResult?.success ? "bg-green-100 border-green-500" : "bg-red-100 border-red-500";

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Admin API Debugger</h1>
      
      {/* Token Analysis Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Token Analysis</h2>
        
        {!token && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4 mb-4">
            <p className="text-yellow-700">No admin token found. Please log in as an admin.</p>
          </div>
        )}
        
        {token && !tokenInfo && (
          <div className="bg-gray-100 border border-gray-300 p-4 rounded animate-pulse">
            Analyzing token...
          </div>
        )}
        
        {tokenInfo && (
          <div className={`border-l-4 p-4 rounded mb-4 ${tokenStatusColor}`}>
            <h3 className="font-bold">
              Token Status: {tokenInfo.valid ? "Valid" : "Invalid"}
            </h3>
            
            {tokenInfo.error && (
              <p className="text-red-600 mt-2">Error: {tokenInfo.error}</p>
            )}
            
            <div className="mt-3">
              <p><strong>Expires:</strong> {tokenInfo.expiresAt || "Unknown"}</p>
              {tokenInfo.expiresIn && (
                <p><strong>Expires in:</strong> {tokenInfo.expiresIn}</p>
              )}
              {tokenInfo.issuedAt && (
                <p><strong>Issued at:</strong> {tokenInfo.issuedAt}</p>
              )}
            </div>
            
            {tokenInfo.payload && (
              <div className="mt-3">
                <p className="font-semibold">Token Payload:</p>
                <pre className="bg-gray-800 text-white p-3 rounded mt-1 overflow-auto max-h-40 text-sm">
                  {JSON.stringify(tokenInfo.payload, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
        
        <button
          onClick={() => analyzeToken(token)}
          disabled={!token}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Re-analyze Token
        </button>
      </div>
      
      {/* API Testing Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">API Connection Test</h2>
        
        <div className="mb-4">
          <label htmlFor="endpoint" className="block mb-2 font-medium">
            Test Endpoint:
          </label>
          <input
            type="text"
            id="endpoint"
            value={testEndpoint}
            onChange={(e) => setTestEndpoint(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div className="flex space-x-3 mb-4">
          <button
            onClick={runApiTest}
            disabled={isLoading || !token}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isLoading ? "Testing..." : "Test API Connection"}
          </button>
          
          <button
            onClick={makeDirectApiCall}
            disabled={isLoading || !token}
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Direct API Call
          </button>
        </div>
        
        {apiTestResult && (
          <div className={`border-l-4 p-4 rounded ${apiStatusColor}`}>
            <h3 className="font-bold">
              API Test Result: {apiTestResult.success ? "Success" : "Failed"}
            </h3>
            
            <p className="mt-2">
              <strong>Status:</strong> {apiTestResult.status}
            </p>
            
            {apiTestResult.error && (
              <p className="text-red-600 mt-2">
                <strong>Error:</strong> {apiTestResult.error}
              </p>
            )}
            
            {apiTestResult.data && (
              <div className="mt-3">
                <p className="font-semibold">Response Data:</p>
                <pre className="bg-gray-800 text-white p-3 rounded mt-1 overflow-auto max-h-60 text-sm">
                  {JSON.stringify(apiTestResult.data, null, 2)}
                </pre>
              </div>
            )}
            
            {apiTestResult.response && (
              <div className="mt-3">
                <p className="font-semibold">Error Response:</p>
                <pre className="bg-gray-800 text-white p-3 rounded mt-1 overflow-auto max-h-60 text-sm">
                  {JSON.stringify(apiTestResult.response, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Troubleshooting Guide */}
      <div className="bg-blue-50 p-4 rounded border border-blue-200">
        <h2 className="text-lg font-semibold mb-2">Troubleshooting Guide</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>If token is invalid, try logging out and logging back in</li>
          <li>Check if token expiration date is in the future</li>
          <li>Verify that the token contains proper admin role claims</li>
          <li>If API test fails with 401, your token might be invalid or expired</li>
          <li>If API test fails with 403, your account might lack proper permissions</li>
          <li>If API test fails with 500, there might be a server-side issue</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminApiDebugger;
