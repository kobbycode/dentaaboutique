#!/usr/bin/env python3
import requests
import json
import os
import sys
from typing import Dict, List, Optional

class FirebaseIndexDeployer:
    def __init__(self, project_id: str, access_token: str):
        self.project_id = project_id
        self.access_token = access_token
        self.base_url = f"https://firestore.googleapis.com/v1/projects/{project_id}/databases/(default)"
        
    def deploy_indexes(self, indexes_data: Dict) -> bool:
        """Deploy indexes to Firebase"""
        url = f"{self.base_url}/indexes"
        
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }
        
        try:
            response = requests.put(url, headers=headers, json=indexes_data)
            
            if response.status_code == 200:
                print("✅ Indexes deployed successfully!")
                print(f"Response: {response.json()}")
                return True
            else:
                print(f"❌ Error deploying indexes: {response.status_code}")
                print(f"Response: {response.text}")
                
                # Try to parse error details
                try:
                    error_details = response.json()
                    if 'error' in error_details:
                        print(f"Error details: {error_details['error']}")
                except:
                    pass
                return False
                
        except requests.exceptions.RequestException as e:
            print(f"❌ Network error: {e}")
            return False
    
    def verify_indexes(self) -> bool:
        """Verify that indexes were created"""
        url = f"{self.base_url}/indexes"
        
        headers = {
            "Authorization": f"Bearer {self.access_token}"
        }
        
        try:
            response = requests.get(url, headers=headers)
            
            if response.status_code == 200:
                indexes = response.json().get('indexes', [])
                print(f"📋 Found {len(indexes)} indexes in Firebase:")
                
                for index in indexes:
                    collection_group = index.get('collectionGroup', 'Unknown')
                    fields = index.get('fields', [])
                    field_str = ", ".join([f"{f['fieldPath']} ({f['order']})" for f in fields])
                    print(f"  - {collection_group}: {field_str}")
                
                return True
            else:
                print(f"❌ Error verifying indexes: {response.status_code}")
                return False
                
        except requests.exceptions.RequestException as e:
            print(f"❌ Network error during verification: {e}")
            return False

def load_indexes_from_file(filepath: str) -> Optional[Dict]:
    """Load indexes from JSON file"""
    try:
        with open(filepath, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"❌ File not found: {filepath}")
        return None
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON in {filepath}: {e}")
        return None

def main():
    # Configuration
    project_id = "dentaa-s-heritage-boutique"
    access_token = os.getenv('FIREBASE_ACCESS_TOKEN')
    
    if not access_token:
        print("❌ FIREBASE_ACCESS_TOKEN environment variable not set")
        print("Set it with: export FIREBASE_ACCESS_TOKEN='your_token_here'")
        sys.exit(1)
    
    # Initialize deployer
    deployer = FirebaseIndexDeployer(project_id, access_token)
    
    # Load indexes from file
    indexes_data = load_indexes_from_file('firestore.indexes.json')
    if not indexes_data:
        sys.exit(1)
    
    print(f"📄 Loaded {len(indexes_data.get('indexes', []))} indexes from firestore.indexes.json")
    
    # Deploy indexes
    if deployer.deploy_indexes(indexes_data):
        print("\n🔄 Verifying indexes...")
        deployer.verify_indexes()
    else:
        sys.exit(1)

if __name__ == "__main__":
    main()