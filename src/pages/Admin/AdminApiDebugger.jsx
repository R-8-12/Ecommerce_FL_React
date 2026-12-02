import React, { useEffect, useState } from 'react';
import '../tests/admin_debug_console';
import { runAdminTokenDebug, fixWrappedToken, createTestAdminToken } from '../tests/admin_token_debug';
import Button from '../components/ui/Button';

const AdminApiDebugger = () => {
  const [results, setResults] = useState(null);
  const [isFixingToken, setIsFixingToken] = useState(false);
  
  const handleRunDiagnostics = async () => {
    const diagnosticResults = await runAdminTokenDebug();
    setResults(diagnosticResults);
  };
  
  const handleFixToken = () => {
    setIsFixingToken(true);
    try {
      const fixedToken = fixWrappedToken();
      setTimeout(() => {
        handleRunDiagnostics();
        setIsFixingToken(false);
      }, 500);
    } catch (error) {
      console.error("Error fixing token:", error);
      setIsFixingToken(false);
    }
  };
  
  const handleCreateTestToken = () => {
    if (window.confirm("This will create a test token for debugging purposes. Your existing token will be replaced. Continue?")) {
      createTestAdminToken();
      setTimeout(() => {
        handleRunDiagnostics();
      }, 500);
    }
  };
  
  useEffect(() => {
    // Run diagnostics on mount
    handleRunDiagnostics();
  }, []);
  
  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-4">Admin API Connection Debugger</h1>
      <p className="mb-4 text-gray-600">
        This tool helps diagnose issues with the admin API connection, specifically related to authentication tokens.
      </p>
      
      <div className="flex space-x-4 mb-6">
        <Button
          onClick={handleRunDiagnostics}
          variant="primary"
        >
          Run Diagnostics
        </Button>
        
        <Button
          onClick={handleFixToken}
          variant="secondary"
          isLoading={isFixingToken}
        >
          Fix Token Format
        </Button>
        
        <Button
          onClick={handleCreateTestToken}
          variant="outline"
        >
          Create Test Token
        </Button>
      </div>
      
      {results && (
        <div>
          <h2 className="text-xl font-semibold mb-2">Diagnostic Results</h2>
          
          <div className="mb-4">
            <h3 className="text-lg font-medium">Token Information</h3>
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="grid grid-cols-2 gap-2">
                <div className="font-medium">Token Exists:</div>
                <div>
                  {results.tokenInfo.exists ? 
                    <span className="text-green-600">✅ Yes</span> : 
                    <span className="text-red-600">❌ No</span>}
                </div>
                
                <div className="font-medium">Token Format:</div>
                <div>
                  {results.tokenInfo.valid ? 
                    <span className="text-green-600">✅ Valid</span> : 
                    <span className="text-red-600">❌ Invalid</span>}
                </div>
                
                <div className="font-medium">Quote Wrapping Issue:</div>
                <div>
                  {results.tokenInfo.hasQuotes ? 
                    <span className="text-red-600">❌ Yes (Issue)</span> : 
                    <span className="text-green-600">✅ No</span>}
                </div>
                
                {results.tokenInfo.token && (
                  <>
                    <div className="font-medium">Token Preview:</div>
                    <div className="overflow-auto text-xs">
                      {results.tokenInfo.token.substring(0, 20)}...
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium">API Connection Test</h3>
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="grid grid-cols-2 gap-2">
                <div className="font-medium">Connection Status:</div>
                <div>
                  {results.apiTest.success ? 
                    <span className="text-green-600">✅ Successful</span> : 
                    <span className="text-red-600">❌ Failed</span>}
                </div>
                
                <div className="font-medium">HTTP Status:</div>
                <div>
                  {results.apiTest.status || 'N/A'}
                  {results.apiTest.status === 401 && 
                    <span className="text-red-600 ml-2">(Unauthorized - Invalid Token)</span>}
                </div>
                
                <div className="font-medium">Message:</div>
                <div>{results.apiTest.message}</div>
              </div>
              
              {results.apiTest.success && results.apiTest.data && (
                <div className="mt-4">
                  <div className="font-medium mb-1">Response Data Preview:</div>
                  <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-60">
                    {JSON.stringify(results.apiTest.data, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      <div className="mt-8 p-4 bg-blue-50 rounded-md">
        <h3 className="font-medium text-blue-800">Troubleshooting Tips</h3>
        <ul className="list-disc pl-5 text-blue-700">
          <li>Ensure you're properly logged in as an admin</li>
          <li>If the token has quote wrapping issues, click "Fix Token Format"</li>
          <li>Check that your backend server is running at http://127.0.0.1:8000</li>
          <li>Verify the admin token is being sent correctly in the Authorization header</li>
          <li>Check server logs for any authentication or CORS errors</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminApiDebugger;
