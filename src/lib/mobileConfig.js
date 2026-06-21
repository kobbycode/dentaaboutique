/**
 * Mobile Configuration System
 * Defines responsive breakpoints, touch targets, animations, performance budgets,
 * and safe area settings for mobile optimization.
 * 
 * Provides parseConfig() and serializeConfig() utilities with round-trip validation.
 */

/**
 * Mobile configuration schema with all required fields
 * @type {Object}
 */
export const mobileConfig = {
  breakpoints: {
    sm: 640,    // Mobile
    md: 768,    // Tablet portrait
    lg: 1024,   // Tablet landscape / Small desktop
    xl: 1280,   // Desktop
    '2xl': 1536 // Large desktop
  },

  touchTargets: {
    minimum: 44,  // WCAG 2.1 AA minimum
    standard: 48,
    large: 56
  },

  spacing: {
    betweenElements: 8,  // Minimum gap between interactive elements
    formFieldMargin: 16,
    gridGap: 16
  },

  animation: {
    navDrawer: {
      duration: 300,  // ms
      damping: 30,
      stiffness: 300
    },
    transitions: {
      min: 150,  // ms
      max: 300
    }
  },

  performance: {
    firstContentfulPaint: 3000,  // ms (3 seconds)
    imageOptimization: {
      formats: ['webp', 'jpeg'],
      sizes: [320, 480, 640, 768, 1024, 1280]
    },
    lazyLoading: {
      threshold: '200px'  // Distance before viewport to load
    }
  },

  safeArea: {
    // env() values from device - applied via CSS automatically
    useInset: true
  },

  accessibility: {
    focusOutlineWidth: 3,  // px
    minContrastRatio: 4.5, // WCAG AA
    screenReaderOptimization: true
  }
};

/**
 * Validates mobile config structure
 * @param {Object} config - Configuration object to validate
 * @throws {Error} If config structure is invalid
 * @private
 */
function validateConfig(config) {
  if (!config || typeof config !== 'object') {
    throw new Error('Config must be an object');
  }

  // Check required top-level keys
  const requiredKeys = ['breakpoints', 'touchTargets', 'spacing', 'animation', 'performance', 'safeArea', 'accessibility'];
  for (const key of requiredKeys) {
    if (!(key in config)) {
      throw new Error(`Missing required config key: ${key}`);
    }
  }

  // Validate breakpoints
  if (!config.breakpoints || typeof config.breakpoints !== 'object') {
    throw new Error('Config.breakpoints must be an object');
  }
  const expectedBreakpoints = ['sm', 'md', 'lg', 'xl', '2xl'];
  for (const key of expectedBreakpoints) {
    if (!(key in config.breakpoints)) {
      throw new Error(`Missing breakpoint: ${key}`);
    }
    if (typeof config.breakpoints[key] !== 'number' || config.breakpoints[key] <= 0) {
      throw new Error(`Breakpoint ${key} must be a positive number`);
    }
  }

  // Validate touchTargets
  if (!config.touchTargets || typeof config.touchTargets !== 'object') {
    throw new Error('Config.touchTargets must be an object');
  }
  const expectedTouchTargets = ['minimum', 'standard', 'large'];
  for (const key of expectedTouchTargets) {
    if (!(key in config.touchTargets)) {
      throw new Error(`Missing touchTarget: ${key}`);
    }
    if (typeof config.touchTargets[key] !== 'number' || config.touchTargets[key] < 44) {
      throw new Error(`Touch target ${key} must be >= 44`);
    }
  }
}

/**
 * Parses JSON configuration into mobile config object
 * Includes validation of required structure and values
 * 
 * @param {string} json - JSON string representation of config
 * @returns {Object} Parsed and validated mobile config object
 * @throws {Error} If JSON is invalid or config structure is incorrect
 * @example
 * const config = parseConfig('{"breakpoints": {...}, ...}');
 */
export function parseConfig(json) {
  if (typeof json !== 'string') {
    throw new Error('Config must be a JSON string');
  }

  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch (e) {
    throw new Error(`Failed to parse config: ${e.message}`);
  }

  // Validate structure
  try {
    validateConfig(parsed);
  } catch (e) {
    throw new Error(`Invalid config structure: ${e.message}`);
  }

  return parsed;
}

/**
 * Serializes mobile config object to JSON string
 * Maintains human-readable formatting
 * 
 * @param {Object} config - Mobile config object to serialize
 * @returns {string} JSON string representation of config
 * @throws {Error} If config is invalid
 * @example
 * const json = serializeConfig(mobileConfig);
 */
export function serializeConfig(config) {
  try {
    validateConfig(config);
  } catch (e) {
    throw new Error(`Cannot serialize invalid config: ${e.message}`);
  }

  return JSON.stringify(config, null, 2);
}

/**
 * Validates round-trip property: parse(serialize(config)) should equal config
 * 
 * @param {Object} config - Mobile config object to test
 * @returns {boolean} True if round-trip produces equivalent config, false otherwise
 * @example
 * const isValid = validateRoundTrip(mobileConfig);
 */
export function validateRoundTrip(config) {
  try {
    const serialized = serializeConfig(config);
    const parsed = parseConfig(serialized);
    
    // Deep equality check
    return JSON.stringify(parsed) === JSON.stringify(config);
  } catch (e) {
    return false;
  }
}

/**
 * Gets a specific configuration value by path
 * Useful for accessing nested config values
 * 
 * @param {Object} config - Mobile config object
 * @param {string} path - Dot-notation path (e.g., 'breakpoints.sm')
 * @returns {*} Configuration value, or undefined if not found
 * @example
 * const smBreakpoint = getConfigValue(mobileConfig, 'breakpoints.sm'); // 640
 */
export function getConfigValue(config, path) {
  const keys = path.split('.');
  let value = config;

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return undefined;
    }
  }

  return value;
}

/**
 * Creates a deep copy of the mobile configuration
 * Useful for creating isolated config instances
 * 
 * @param {Object} config - Mobile config object to clone
 * @returns {Object} Deep copy of config
 * @example
 * const configCopy = cloneConfig(mobileConfig);
 */
export function cloneConfig(config) {
  return JSON.parse(JSON.stringify(config));
}

export default mobileConfig;
