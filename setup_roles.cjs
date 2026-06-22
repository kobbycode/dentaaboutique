const { GoogleAuth } = require('google-auth-library');
const https = require('https');
const fs = require('fs');

const sa = JSON.parse(fs.readFileSync('service-account-fixed.json', 'utf8'));
const projectId = 'boutique-f2fcb';

function api(method, hostname, path, token, body) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname, path, method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    };
    const data = body ? JSON.stringify(body) : undefined;
    if (data) opts.headers['Content-Length'] = Buffer.byteLength(data);
    const req = https.request(opts, (res) => {
      let r = '';
      res.on('data', c => r += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(r) }); }
        catch(e) { resolve({ status: res.statusCode, body: r }); }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  // Get token
  const auth = new GoogleAuth({
    credentials: sa,
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
  });
  const client = await auth.getClient();
  const token = (await client.getAccessToken()).token;
  console.log('Token obtained');

  // Check current IAM policy
  console.log('\n=== Current IAM Policy ===');
  const { body: policy } = await api('POST', 'cloudresourcemanager.googleapis.com',
    `/v1/projects/${projectId}:getIamPolicy`, token, {});
  console.log('Bindings:', JSON.stringify(policy.bindings || []).substring(0, 500));

  // Check if our service account has any roles
  const ourAccount = 'serviceAccount:' + sa.client_email;
  const existingRoles = (policy.bindings || [])
    .filter(b => b.members && b.members.includes(ourAccount))
    .map(b => b.role);
  console.log('Our SA current roles:', existingRoles);

  // Roles we need
  const neededRoles = [
    'roles/firebaserules.admin',
    'roles/datastore.indexAdmin',
    'roles/firebase.admin',
  ];

  const missingRoles = neededRoles.filter(r => !existingRoles.includes(r));
  console.log('Missing roles:', missingRoles);

  if (missingRoles.length > 0) {
    console.log('\n=== Adding missing roles ===');
    const newBindings = [...(policy.bindings || [])];
    
    for (const role of missingRoles) {
      const existing = newBindings.find(b => b.role === role);
      if (existing) {
        if (!existing.members.includes(ourAccount)) {
          existing.members.push(ourAccount);
        }
      } else {
        newBindings.push({ role, members: [ourAccount] });
      }
    }

    const { status, body } = await api('POST', 'cloudresourcemanager.googleapis.com',
      `/v1/projects/${projectId}:setIamPolicy`, token, {
        policy: { bindings: newBindings, etag: policy.etag },
      });
    console.log('setIamPolicy response:', status, JSON.stringify(body).substring(0, 300));
    
    if (status === 200) {
      console.log('\nRoles granted! Now run the deploy script again.');
    } else {
      console.log('\nFailed to grant roles. You may need to do this manually.');
      console.log('Go to: https://console.cloud.google.com/iam-admin/iam?project=boutique-f2fcb');
      console.log('Find', sa.client_email, 'and add these roles:');
      missingRoles.forEach(r => console.log('  - ' + r));
    }
  } else {
    console.log('All needed roles already present!');
  }
}

main().catch(e => console.error('Error:', e.message));
