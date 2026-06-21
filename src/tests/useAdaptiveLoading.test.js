import { renderHook, act } from '@testing-library/react-hooks';
import { useAdaptiveLoading } from '../hooks/useAdaptiveLoading';
import * as networkHook from '../hooks/useNetworkStatus';

// Mock the useNetworkStatus hook to simulate different network conditions
jest.mock('../hooks/useNetworkStatus');

describe('useAdaptiveLoading hook', () => {
  const mockNetwork = (overrides = {}) => {
    networkHook.useNetworkStatus.mockReturnValue({
      effectiveType: '4g',
      saveData: false,
      downlink: 10,
      online: true,
      ...overrides,
    });
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('fast connection – no reductions', () => {
    mockNetwork({ effectiveType: '4g', downlink: 12, saveData: false, online: true });
    const { result } = renderHook(() => useAdaptiveLoading());
    expect(result.current.shouldReduceQuality).toBe(false);
    expect(result.current.disableAnimations).toBe(false);
    expect(result.current.shouldPaginate).toBe(false);
    expect(result.current.deferNonCritical).toBe(false);
  });

  test('slow connection – reduces quality and disables animations', () => {
    mockNetwork({ effectiveType: '2g', downlink: 0.5, saveData: false, online: true });
    const { result } = renderHook(() => useAdaptiveLoading());
    expect(result.current.shouldReduceQuality).toBe(true);
    expect(result.current.disableAnimations).toBe(true);
    expect(result.current.shouldPaginate).toBe(true);
    expect(result.current.deferNonCritical).toBe(true);
  });

  test('saveData enabled – treats as slow', () => {
    mockNetwork({ saveData: true });
    const { result } = renderHook(() => useAdaptiveLoading());
    expect(result.current.shouldReduceQuality).toBe(true);
    expect(result.current.disableAnimations).toBe(true);
  });

  test('offline – all adaptations active', () => {
    mockNetwork({ online: false });
    const { result } = renderHook(() => useAdaptiveLoading());
    expect(result.current.shouldReduceQuality).toBe(true);
    expect(result.current.disableAnimations).toBe(true);
    expect(result.current.shouldPaginate).toBe(true);
    expect(result.current.deferNonCritical).toBe(true);
  });
});