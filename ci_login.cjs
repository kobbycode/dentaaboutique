// Use firebase-tools programmatic API for login:ci
const fbPath = 'C:\\Users\\danie\\AppData\\Roaming\\npm\\node_modules\\firebase-tools';
const { login } = require(fbPath);

async function main() {
  try {
    console.log('Attempting login:ci via firebase-tools API...');
    const result = await login.ci();
    console.log('Result:', result);
  } catch (e) {
    console.error('Error:', e.message);
    if (e.message && e.message.includes('non-interactive')) {
      console.log('\nThe firebase-tools API also refuses non-interactive login.');
      console.log('Your options:');
      console.log('1. Run this in your terminal: npx firebase login:ci');
      console.log('   It will show a URL. Open it, authenticate, then paste the token back here.');
      console.log('2. Or download a fresh service account JSON key from Firebase Console.');
    }
  }
}

main();
