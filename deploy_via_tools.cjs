// Use firebase-tools programmatic API with ADC / service account
const { deploy } = require('C:\\Users\\danie\\AppData\\Roaming\\npm\\node_modules\\firebase-tools');
const fs = require('fs');

async function main() {
  // Set up GOOGLE_APPLICATION_CREDENTIALS
  process.env.GOOGLE_APPLICATION_CREDENTIALS = fs.realpathSync('service-account-fixed.json');
  process.env.FIREBASE_DEPLOY_AGENT = 'opencode';

  try {
    const result = await deploy({
      project: 'boutique-f2fcb',
      targets: ['firestore'],
      cwd: __dirname,
      nonInteractive: true,
    });
    console.log('Deploy result:', JSON.stringify(result, null, 2));
  } catch (e) {
    console.error('Deploy failed:', e.message);
    console.error(e.stack);
  }
}

main();
