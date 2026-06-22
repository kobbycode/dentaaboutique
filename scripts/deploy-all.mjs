import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import https from 'https';
import { GoogleAuth } from 'google-auth-library';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function section(title) {
  const line = '='.repeat(60);
  console.log(`\n${line}\n  ${title}\n${line}`);
}

function ok(msg)  { console.log(`  \x1b[32m\u2713\x1b[0m ${msg}`); }
function info(msg){ console.log(`  \x1b[36m\u25B6\x1b[0m ${msg}`); }
function fail(msg){ console.log(`  \x1b[31m\u2717\x1b[0m ${msg}`); }

function getProjectId() {
  const envPath = resolve(ROOT, '.env');
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, 'utf8').split('\n')) {
      const m = line.trim().match(/^FIREBASE_PROJECT_ID=(.+)/);
      if (m) return m[1].trim().replace(/^"|"$/g, '');
    }
  }
  return 'boutique-f2fcb';
}

function loadServiceAccount() {
  const paths = [
    resolve(ROOT, 'service-account-fixed.json'),
    resolve(ROOT, 'service-account.json'),
  ];
  for (const p of paths) {
    if (existsSync(p)) {
      return JSON.parse(readFileSync(p, 'utf8'));
    }
  }

  // Fallback: construct from env vars
  const envPath = resolve(ROOT, '.env');
  if (existsSync(envPath)) {
    const env = {};
    for (const line of readFileSync(envPath, 'utf8').split('\n')) {
      const eq = line.trim().indexOf('=');
      if (eq > 0) env[line.trim().slice(0, eq)] = line.trim().slice(eq + 1).replace(/^"|"$/g, '');
    }
    if (env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY_BASE64) {
      const pem = Buffer.from(env.FIREBASE_PRIVATE_KEY_BASE64, 'base64').toString('utf8');
      return {
        client_email: env.FIREBASE_CLIENT_EMAIL,
        private_key: pem,
        project_id: env.FIREBASE_PROJECT_ID || 'boutique-f2fcb',
      };
    }
  }

  throw new Error('No service account found. Check service-account-fixed.json or .env');
}

async function getAccessToken(sa) {
  const auth = new GoogleAuth({
    credentials: sa,
    scopes: [
      'https://www.googleapis.com/auth/cloud-platform',
      'https://www.googleapis.com/auth/datastore',
      'https://www.googleapis.com/auth/firebase',
      'https://www.googleapis.com/auth/devstorage.read_write',
    ],
  });
  const client = await auth.getClient();
  const token = await client.getAccessToken();
  return token.token;
}

function api(method, hostname, path, token, body) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname,
      path,
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    };
    const data = body ? JSON.stringify(body) : undefined;
    if (data) opts.headers['Content-Length'] = Buffer.byteLength(data);
    const req = https.request(opts, (res) => {
      let r = '';
      res.on('data', c => r += c);
      res.on('end', () => resolve({ status: res.statusCode, body: r }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function deployFirestoreRules(projectId, token) {
  const rulesPath = resolve(ROOT, 'firestore.rules');
  if (!existsSync(rulesPath)) { info('firestore.rules not found, skipping'); return true; }
  const content = readFileSync(rulesPath, 'utf8');

  info('Creating Firestore rules release...');

  const { status: rsStatus, body: rsBody } = await api('POST', 'firebaserules.googleapis.com',
    `/v1/projects/${projectId}/rulesets`, token,
    { source: { files: [{ name: 'firestore.rules', content }] } },
  );

  let rulesetName;
  if (rsStatus === 200) {
    rulesetName = JSON.parse(rsBody).name;
  } else if (rsStatus === 409) {
    // Already exists, get the latest ruleset
    info('Ruleset exists, reusing');
    const { body: listBody } = await api('GET', 'firebaserules.googleapis.com',
      `/v1/projects/${projectId}/rulesets?pageSize=1`, token);
    const list = JSON.parse(listBody);
    if (list.rulesets?.length) rulesetName = list.rulesets[0].name;
    else { fail('No existing ruleset found'); return false; }
  } else {
    fail(`Create ruleset failed (${rsStatus}): ${rsBody.substring(0, 200)}`);
    return false;
  }

  if (rulesetName) {
    const { status: relStatus, body: relBody } = await api('POST', 'firebaserules.googleapis.com',
      `/v1/projects/${projectId}/releases`, token,
      {
        name: `projects/${projectId}/releases/cloud.firestore`,
        rulesetName: rulesetName,
      },
    );
    const errBody = typeof relBody === 'string' ? relBody : JSON.stringify(relBody);
    if (relStatus === 409) {
      // Release already exists, update it instead
      const { status: upStatus, body: upBody } = await api('PATCH', 'firebaserules.googleapis.com',
        `/v1/projects/${projectId}/releases/cloud.firestore`, token,
        {
          release: {
            name: `projects/${projectId}/releases/cloud.firestore`,
            rulesetName: rulesetName,
          },
        },
      );
      const upErr = typeof upBody === 'string' ? upBody : JSON.stringify(upBody);
      if (upStatus !== 200) {
        fail(`Update release failed (${upStatus}): ${upErr.substring(0, 200)}`);
        return false;
      }
    } else if (relStatus !== 200) {
      fail(`Create release failed (${relStatus}): ${errBody.substring(0, 200)}`);
      return false;
    }
  }

  ok('Firestore rules deployed');
  return true;
}

async function deployStorageRules(projectId, token) {
  const rulesPath = resolve(ROOT, 'storage.rules');
  if (!existsSync(rulesPath)) { info('storage.rules not found, skipping'); return true; }
  const content = readFileSync(rulesPath, 'utf8');

  info('Creating Storage rules release...');

  const { status: rsStatus, body: rsBody } = await api('POST', 'firebaserules.googleapis.com',
    `/v1/projects/${projectId}/rulesets`, token,
    { source: { files: [{ name: 'storage.rules', content }] } },
  );

  let rulesetName;
  if (rsStatus === 200) {
    rulesetName = JSON.parse(rsBody).name;
  } else if (rsStatus === 409) {
    info('Storage ruleset exists, reusing');
    const { body: listBody } = await api('GET', 'firebaserules.googleapis.com',
      `/v1/projects/${projectId}/rulesets?pageSize=1`, token);
    const list = JSON.parse(listBody);
    if (list.rulesets?.length) rulesetName = list.rulesets[0].name;
    else { fail('No existing ruleset found'); return false; }
  } else {
    fail(`Create storage ruleset failed (${rsStatus}): ${rsBody.substring(0, 200)}`);
    return false;
  }

  if (rulesetName) {
    const { status: relStatus, body: relBody } = await api('POST', 'firebaserules.googleapis.com',
      `/v1/projects/${projectId}/releases`, token,
      {
        name: `projects/${projectId}/releases/firebase.storage`,
        rulesetName: rulesetName,
      },
    );
    const errBody = typeof relBody === 'string' ? relBody : JSON.stringify(relBody);
    if (relStatus === 409) {
      const { status: upStatus, body: upBody } = await api('PATCH', 'firebaserules.googleapis.com',
        `/v1/projects/${projectId}/releases/firebase.storage`, token,
        {
          release: {
            name: `projects/${projectId}/releases/firebase.storage`,
            rulesetName: rulesetName,
          },
        },
      );
      const upErr = typeof upBody === 'string' ? upBody : JSON.stringify(upBody);
      if (upStatus !== 200) {
        fail(`Update storage release failed (${upStatus}): ${upErr.substring(0, 200)}`);
        return false;
      }
    } else if (relStatus !== 200) {
      fail(`Create storage release failed (${relStatus}): ${errBody.substring(0, 200)}`);
      return false;
    }
  }

  ok('Storage rules deployed');
  return true;
}

async function deployFirestoreIndexes(projectId, token) {
  const indexesPath = resolve(ROOT, 'firestore.indexes.json');
  if (!existsSync(indexesPath)) { info('firestore.indexes.json not found, skipping'); return true; }
  const indexes = JSON.parse(readFileSync(indexesPath, 'utf8'));
  const count = indexes?.indexes?.length || 0;

  if (count === 0) { info('No indexes to deploy'); return true; }
  info(`Deploying ${count} composite index${count !== 1 ? 'es' : ''}...`);

  let deployed = 0;
  for (const idx of indexes.indexes) {
    const group = idx.collectionGroup;
    const fields = idx.fields.map(f => f.fieldPath).join(', ');
    info(`  Index: ${group} (${fields})`);

    const body = {
      fields: idx.fields.map(f => ({
        fieldPath: f.fieldPath,
        order: f.order || 'ASCENDING',
      })),
      queryScope: idx.queryScope || 'COLLECTION',
    };

    const { status, body: respBody } = await api('POST', 'firestore.googleapis.com',
      `/v1/projects/${projectId}/databases/(default)/collectionGroups/${encodeURIComponent(group)}/indexes`, token,
      body,
    );

    if (status === 200) {
      deployed++;
      ok(`  Created index for ${group}`);
    } else if (status === 409) {
      deployed++;
      info(`  Already exists (${group})`);
    } else {
      const errBody = typeof respBody === 'string' ? respBody : JSON.stringify(respBody);
      fail(`  Failed (${status}): ${errBody.substring(0, 200)}`);
    }
  }

  ok(`Indexes deployed (${deployed}/${count})`);
  return deployed === count;
}

async function verifyDeployment(projectId, token) {
  section('Verification');

  const { status: rStatus, body: rBody } = await api('GET', 'firebaserules.googleapis.com',
    `/v1/projects/${projectId}/releases/${encodeURIComponent('cloud.firestore/' + projectId + '/(default)')}`, token);
  if (rStatus === 200) ok(`Firestore rules release: active`);
  else info(`Firestore rules check: ${rStatus}`);

  const { status: sStatus } = await api('GET', 'firebaserules.googleapis.com',
    `/v1/projects/${projectId}/releases/${encodeURIComponent('firebase.storage/' + projectId + '/default')}`, token);
  if (sStatus === 200) ok('Storage rules release: active');
  else info(`Storage rules check: ${sStatus}`);

  const { status: iStatus, body: iBody } = await api('GET', 'firestore.googleapis.com',
    `/v1/projects/${projectId}/databases/(default)/collectionGroups/-/indexes`, token);
  if (iStatus === 200) {
    const idxs = JSON.parse(iBody).indexes || [];
    ok(`Firestore indexes: ${idxs.length} total`);
    for (const idx of idxs) {
      const fields = (idx.fields || []).map(f => f.fieldPath).join(', ');
      console.log(`     - ${idx.collectionGroup}: ${fields} (${idx.state})`);
    }
  } else {
    info(`Index list check: ${iStatus}`);
  }
}

async function main() {
  const projectId = 'boutique-f2fcb';

  console.log(`
  \x1b[33m============================================\x1b[0m
  \x1b[33m  Firebase Deploy Script\x1b[0m
  \x1b[33m  Project: ${projectId}\x1b[0m
  \x1b[33m============================================\x1b[0m`);

  section('1. Service Account Auth');
  let sa;
  try {
    sa = loadServiceAccount();
    ok(`Loaded: ${sa.client_email}`);
  } catch (e) {
    fail(e.message);
    process.exit(1);
  }

  info('Requesting access token...');
  const token = await getAccessToken(sa);
  ok('Access token obtained');

  section('2. Firestore Rules');
  await deployFirestoreRules(projectId, token);

  section('3. Storage Rules');
  await deployStorageRules(projectId, token);

  section('4. Firestore Indexes');
  await deployFirestoreIndexes(projectId, token);

  await verifyDeployment(projectId, token);

  console.log(`\n  \x1b[32m\u2713\x1b[0m Deployment complete for \x1b[33m${projectId}\x1b[0m
  \n  Next: run \x1b[36mnpm run dev\x1b[0m and verify collections load.\n`);
}

main().catch((e) => {
  console.error(`\n  \x1b[31mDeploy failed:\x1b[0m ${e.message}`);
  process.exit(1);
});
