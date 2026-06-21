'use client';

/**
 * useNetworkStatus Hook
 * Detects network type and connection quality
 * Provides connection type, effective type, downlink speed, RTT, and save-data preference
 */

import { useEffect, useState, useCallback } from 'react';

/**
 * Gets connection info from navigator.connection (Network Information API)
 * Falls back to default values if API not available
 * 
 * @private
 * @returns {Object} Connection info object
 */
function getConnectionInfo() {
  if (typeof window === 'undefined') {
    return {
      online: true,
      type: 'unknown',
      effectiveType: '4g',
      downlink: 10,
      rtt: 50,
      saveData: false
    };
  }

  const nav = navigator;

  // Default connection info
  const defaultInfo = {
    online: nav.onLine,
    type: 'unknown',
    effectiveType: '4g',
    downlink: 10,
    rtt: 50,
    saveData: false
  };

  // Check if Network Information API is available
  if (!('connection' in nav) && !('mozConnection' in nav) && !('webkitConnection' in nav)) {
    return defaultInfo;
  }

  // Get connection object (with vendor prefixes)
  const connection = nav.connection || nav.mozConnection || nav.webkitConnection;

  if (!connection) {
    return defaultInfo;
  }

  return {
    online: nav.onLine,
    type: connection.type || 'unknown',
    effectiveType: connection.effectiveType || '4g',
    downlink: connection.downlink || 10,
    rtt: connection.rtt || 50,
    saveData: connection.saveData || false
  };
}

/**
 * Hook to detect network type and connection quality
 * 
 * Returns object with:
 * - online: Boolean, true if device has internet connection
 * - type: String, connection type ('wifi', '4g', '3g', '2g', 'unknown')
 * - effectiveType: String, effective connection type ('4g', '3g', '2g', 'slow-2g')
 * - downlink: Number, estimated downlink speed in Mbps
 * - rtt: Number, estimated round-trip time in ms
 * - saveData: Boolean, true if user has enabled data saver mode
 * 
 * Network effective types explained:
 * - '4g': Fast connection (LTE, 5G, WiFi)
 * - '3g': Medium connection (older mobile networks)
 * - '2g': Slow connection (EDGE, older networks)
 * - 'slow-2g': Very slow connection (satellite, deprecated networks)
 * 
 * @returns {Object} Network status object
 * 
 * @example
 * const network = useNetworkStatus();
 * if (network.effectiveType === 'slow-2g') {
 *   // Use lower-quality images, disable animations
 * }
 * 
 * @example
 * const { online, saveData } = useNetworkStatus();
 * if (!online) {
 *   // Show offline message
 * }
 * if (saveData) {
 *   // Reduce data usage
 * }
 */
export function useNetworkStatus() {
  const [connection, setConnection] = useState({
    online: true,
    type: 'unknown',
    effectiveType: '4g',
    downlink: 10,
    rtt: 50,
    saveData: false
  });

  // Connection change handler
  const handleConnectionChange = useCallback(() => {
    const newConnection = getConnectionInfo();
    setConnection(newConnection);
  }, []);

  // Online/offline handlers
  const handleOnline = useCallback(() => {
    setConnection(prev => ({ ...prev, online: true }));
  }, []);

  const handleOffline = useCallback(() => {
    setConnection(prev => ({ ...prev, online: false }));
  }, []);

  // Set up listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Get initial connection state
    const initialConnection = getConnectionInfo();
    setConnection(initialConnection);

    // Get connection object for listeners
    const nav = navigator;
    const connObj = nav.connection || nav.mozConnection || nav.webkitConnection;

    // Add connection change listener if available
    if (connObj) {
      connObj.addEventListener('change', handleConnectionChange);
    }

    // Add online/offline listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup
    return () => {
      if (connObj) {
        connObj.removeEventListener('change', handleConnectionChange);
      }
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleConnectionChange, handleOnline, handleOffline]);

  return connection;
}

export default useNetworkStatus;
