const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize with service account
const sa = JSON.parse(fs.readFileSync('service-account-fixed.json', 'utf8'));

if (admin.apps.length === 0) {
  admin.initializeApp({
    credential: admin.credential.cert(sa),
    projectId: 'boutique-f2fcb',
  });
}

async function main() {
  // Deploy Firestore rules
  console.log('=== Deploying Firestore Rules ===');
  const firestoreRules = fs.readFileSync('firestore.rules', 'utf8');
  const firestoreRuleset = await admin.securityRules().createRulesetFromSource(firestoreRules);
  console.log('Firestore ruleset created:', firestoreRuleset.name);

  // Get or create the release
  const releaseName = `cloud.firestore/boutique-f2fcb/(default)`;
  try {
    await admin.securityRules().releaseFirestoreRuleset(firestoreRuleset.name);
    console.log('Firestore rules released');
  } catch (e) {
    console.log('Firestore release error:', e.message);
    // Try updating existing release
    try {
      await admin.securityRules().updateRuleset(firestoreRuleset.name);
      console.log('Updated');
    } catch(e2) {
      console.log('Update also failed:', e2.message);
    }
  }

  // Deploy Storage rules
  console.log('\n=== Deploying Storage Rules ===');
  const storageRules = fs.readFileSync('storage.rules', 'utf8');
  
  // The firebase-admin SDK may not have a separate method for storage
  // Let's use the same rulesets approach
  const storageRuleset = await admin.securityRules().createRulesetFromSource(storageRules);
  console.log('Storage ruleset created:', storageRuleset.name);
  
  try {
    await admin.securityRules().releaseFirebaseRuleset(storageRuleset.name);
    console.log('Storage rules released');
  } catch (e) {
    console.log('Storage release error:', e.message);
  }

  console.log('\nDone! Run `npm run dev` to test.');
}

main().catch(e => {
  console.error('Error:', e.message);
  console.error(e.stack);
});
