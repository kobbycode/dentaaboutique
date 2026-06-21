const https = require('https');
const fs = require('fs');
const { URL } = require('url');

class FirebaseIndexDeployer {
    constructor(projectId, accessToken) {
        this.projectId = projectId;
        this.accessToken = accessToken;
        this.baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)`;
    }

    async deployIndexes(indexesData) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseUrl}/indexes`;
            
            const data = JSON.stringify(indexesData);
            
            const options = {
                hostname: 'firestore.googleapis.com',
                port: 443,
                path: `/v1/projects/${this.projectId}/databases/(default)/indexes`,
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`,
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data)
                }
            };

            const req = https.request(options, (res) => {
                let responseData = '';
                
                res.on('data', (chunk) => {
                    responseData += chunk;
                });
                
                res.on('end', () => {
                    if (res.statusCode === 200) {
                        console.log('✅ Indexes deployed successfully!');
                        console.log('Response:', JSON.parse(responseData));
                        resolve(true);
                    } else {
                        console.log(`❌ Error deploying indexes: ${res.statusCode}`);
                        console.log('Response:', responseData);
                        resolve(false);
                    }
                });
            });

            req.on('error', (e) => {
                console.error(`Problem with request: ${e.message}`);
                reject(e);
            });

            req.write(data);
            req.end();
        });
    }

    async verifyIndexes() {
        return new Promise((resolve, reject) => {
            const url = `${this.baseUrl}/indexes`;
            
            const options = {
                hostname: 'firestore.googleapis.com',
                port: 443,
                path: `/v1/projects/${this.projectId}/databases/(default)/indexes`,
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`
                }
            };

            const req = https.request(options, (res) => {
                let responseData = '';
                
                res.on('data', (chunk) => {
                    responseData += chunk;
                });
                
                res.on('end', () => {
                    if (res.statusCode === 200) {
                        const indexes = JSON.parse(responseData).indexes || [];
                        console.log(`📋 Found ${indexes.length} indexes in Firebase:`);
                        
                        indexes.forEach(index => {
                            const collectionGroup = index.collectionGroup || 'Unknown';
                            const fields = index.fields || [];
                            const fieldStr = fields.map(f => `${f.fieldPath} (${f.order})`).join(', ');
                            console.log(`  - ${collectionGroup}: ${fieldStr}`);
                        });
                        
                        resolve(true);
                    } else {
                        console.log(`❌ Error verifying indexes: ${res.statusCode}`);
                        resolve(false);
                    }
                });
            });

            req.on('error', (e) => {
                console.error(`Problem with request: ${e.message}`);
                reject(e);
            });

            req.end();
        });
    }
}

// Main function
async function main() {
    const projectId = 'dentaa-s-heritage-boutique';
    const accessToken = process.env.FIREBASE_ACCESS_TOKEN;
    
    if (!accessToken) {
        console.error('❌ FIREBASE_ACCESS_TOKEN environment variable not set');
        console.log('Set it with: export FIREBASE_ACCESS_TOKEN="your_token_here"');
        process.exit(1);
    }
    
    // Load indexes from file
    let indexesData;
    try {
        const data = fs.readFileSync('firestore.indexes.json', 'utf8');
        indexesData = JSON.parse(data);
        console.log(`📄 Loaded ${indexesData.indexes?.length || 0} indexes from firestore.indexes.json`);
    } catch (error) {
        console.error('❌ Error loading indexes file:', error.message);
        process.exit(1);
    }
    
    // Initialize deployer
    const deployer = new FirebaseIndexDeployer(projectId, accessToken);
    
    // Deploy indexes
    const success = await deployer.deployIndexes(indexesData);
    if (success) {
        console.log('\n🔄 Verifying indexes...');
        await deployer.verifyIndexes();
    } else {
        process.exit(1);
    }
}

main().catch(console.error);