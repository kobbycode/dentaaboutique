# Firebase Index Deployment

This directory contains scripts to deploy Firestore indexes to your Firebase project `dentaa-s-heritage-boutique`.

## Overview

The existing `firestore.indexes.json` file contains 4 indexes for your collections:
- `reviews` collection (productId + createdAt)
- `orders` collection (userId + createdAt)
- `coupons` collection (code + active)
- `journal_posts` collection (slug + createdAt)

These scripts will deploy these indexes to your Firebase project using the REST API.

## Prerequisites

1. **Firebase Project**: Your project `dentaa-s-heritage-boutique` must exist in Firebase
2. **Service Account**: You need a service account with `firestore.indexes.create` permissions
3. **Access Token**: A valid Firebase/Google Cloud access token

## Quick Start

### Option 1: Python Script (Recommended)

1. **Install dependencies**:
   ```bash
   pip install requests
   ```

2. **Generate access token**:
   ```bash
   # Method 1: Using Python
   python3 -c "
   import json
   import requests
   from google.auth import service_account
   
   # Load service account
   with open('service-account.json', 'r') as f:
       creds = json.load(f)
   
   # Create credentials object
   credentials = service_account.Credentials.from_service_account_info(creds)
   
   # Get access token
   token = credentials.token
   print(token)
   " > token.txt
   
   # Set the token
   export FIREBASE_ACCESS_TOKEN=$(cat token.txt)
   ```

3. **Deploy indexes**:
   ```bash
   python deploy-indexes-rest.py
   ```

### Option 2: Node.js Script

1. **Install dependencies**:
   ```bash
   npm init -y
   npm install
   ```

2. **Generate access token** (same as Python):
   ```bash
   python3 -c "
   import json
   import requests
   from google.auth import service_account
   
   with open('service-account.json', 'r') as f:
       creds = json.load(f)
   
   credentials = service_account.Credentials.from_service_account_info(creds)
   print(credentials.token)
   " > token.txt
   
   export FIREBASE_ACCESS_TOKEN=$(cat token.txt)
   ```

3. **Deploy indexes**:
   ```bash
   node deploy-indexes-node.js
   ```

## Files in This Directory

### `service-account.json`
Your Firebase service account credentials. Contains:
- Project ID: `dentaa-s-heritage-boutique`
- Service account email: `firebase-adminsdk-fbsvc@dentaa-s-heritage-boutique.iam.gserviceaccount.com`
- Private key for authentication

### `firestore.indexes.json`
Contains the index configurations to deploy:
```json
{
  "indexes": [
    {
      "collectionGroup": "reviews",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "productId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "orders",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "coupons",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "code", "order": "ASCENDING" },
        { "fieldPath": "active", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "journal_posts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "slug", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    }
  ],
  "fieldOverrides": []
}
```

### `deploy-indexes-rest.py`
Python script to deploy indexes using Firebase REST API.

### `deploy-indexes-node.js`
Node.js script to deploy indexes using Firebase REST API.

## How It Works

1. **Authentication**: The scripts use your access token to authenticate with Firebase
2. **Deployment**: They send a PUT request to the Firebase REST API with the index configurations
3. **Verification**: After deployment, they verify that the indexes were created successfully
4. **Output**: They provide clear feedback on the deployment process

## Important Notes

1. **Index Creation Time**: Indexes take 1-5 minutes to create
2. **Permissions**: Your service account must have `firestore.indexes.create` permissions
3. **Error Handling**: The scripts include comprehensive error handling
4. **Verification**: The scripts verify that indexes were created successfully
5. **No Deletion**: You cannot delete existing indexes via these scripts

## Troubleshooting

### Common Issues

1. **Access Token Error**:
   ```
   ❌ FIREBASE_ACCESS_TOKEN environment variable not set
   ```
   **Solution**: Generate a token using the service account and set it as an environment variable.

2. **Permission Error**:
   ```
   ❌ Error deploying indexes: 403
   ```
   **Solution**: Ensure your service account has the required permissions.

3. **Network Error**:
   ```
   ❌ Network error: Failed to connect to host
   ```
   **Solution**: Check your internet connection and ensure you can reach firestore.googleapis.com.

### Getting Help

If you encounter issues:

1. **Check permissions**: Ensure your service account has `firestore.indexes.create` permissions
2. **Verify project**: Ensure you're deploying to the correct project (`dentaa-s-heritage-boutique`)
3. **Check token**: Ensure your access token is valid and not expired
4. **Review logs**: The scripts provide detailed error messages

## Alternative: Firebase CLI

If you have access to the Firebase CLI and can authenticate interactively:

```bash
firebase login
firebase use dentaa-s-heritage-boutique
firebase deploy --only firestore:indexes
```

## Post-Deployment

After deploying indexes:

1. **Verify in Firebase Console**: Go to [Firebase Console](https://console.firebase.google.com) → Firestore Database → Indexes
2. **Check status**: All indexes should show status "READY"
3. **Test queries**: Test your queries that use these indexes to ensure they work correctly

## Support

If you need help with this deployment:

1. Check the script output for error messages
2. Verify your service account permissions
3. Ensure you're using the correct project ID
4. Check that your access token is valid

## License

This deployment solution is provided as-is to help you deploy your Firestore indexes to Firebase.