// Admin Token Debug Console
import { runAdminTokenDebug, fixWrappedToken, createTestAdminToken } from './admin_token_debug';

// Execute when needed from console
window.adminTokenDebug = {
  run: runAdminTokenDebug,
  fix: fixWrappedToken,
  createTest: createTestAdminToken
};

console.log(`
============================================================
🛠️ Admin Token Debugger loaded
============================================================

Run the following commands in the console to debug admin token issues:

• window.adminTokenDebug.run() - Run full token diagnostics
• window.adminTokenDebug.fix() - Fix quoted token issues
• window.adminTokenDebug.createTest() - Create a test token (development only)

============================================================
`);

// Auto-run diagnostics
setTimeout(() => {
  runAdminTokenDebug();
}, 500);

export default { runAdminTokenDebug, fixWrappedToken, createTestAdminToken };
