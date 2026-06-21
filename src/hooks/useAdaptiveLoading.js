/**
 * useAdaptiveLoading – provides recommendations for asset loading based on
 * the current network conditions (as reported by useNetworkStatus).
 *
 * Returns an object with boolean flags that components can use to:
 *   • reduce image quality/size
 *   • disable or simplify animations
 *   • paginate large data tables
 *   • defer non‑critical UI features
 */
import { useNetworkStatus } from './useNetworkStatus';

export function useAdaptiveLoading() {
  const { effectiveType, saveData, downlink, online } = useNetworkStatus();

  // Determine if connection is considered "slow"
  const isSlow = !online || saveData || ['2g', 'slow-2g', '3g'].includes(effectiveType);

  // Heuristics – can be tuned later
  const shouldReduceQuality = isSlow || downlink < 2; // <2Mbps → lower-res images
  const disableAnimations = isSlow; // avoid heavy CSS/JS animations on slow connections
  const shouldPaginate = isSlow; // large tables can be chunked
  const deferNonCritical = isSlow; // component can lazy‑load later

  return {
    shouldReduceQuality,
    disableAnimations,
    shouldPaginate,
    deferNonCritical,
    connectionInfo: { effectiveType, saveData, downlink, online },
  };
}

export default useAdaptiveLoading;
