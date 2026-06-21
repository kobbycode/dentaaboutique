/**
 * Tests for mobileConfig module
 * Tests parseConfig, serializeConfig, and round-trip validation
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  mobileConfig,
  parseConfig,
  serializeConfig,
  validateRoundTrip,
  getConfigValue,
  cloneConfig
} from './mobileConfig.js';

describe('mobileConfig', () => {
  describe('Configuration Object', () => {
    test('should have all required top-level keys', () => {
      const requiredKeys = ['breakpoints', 'touchTargets', 'spacing', 'animation', 'performance', 'safeArea', 'accessibility'];
      for (const key of requiredKeys) {
        assert.ok(key in mobileConfig, `Missing key: ${key}`);
      }
    });

    test('should have correct breakpoint values', () => {
      assert.deepEqual(mobileConfig.breakpoints, {
        sm: 640,
        md: 768,
        lg: 1024,
        xl: 1280,
        '2xl': 1536
      });
    });

    test('should have touch targets with minimum 44px', () => {
      assert.equal(mobileConfig.touchTargets.minimum, 44);
      assert.equal(mobileConfig.touchTargets.standard, 48);
      assert.equal(mobileConfig.touchTargets.large, 56);
    });

    test('should have animation configuration', () => {
      assert.ok(mobileConfig.animation.navDrawer);
      assert.equal(mobileConfig.animation.navDrawer.duration, 300);
      assert.ok(mobileConfig.animation.transitions);
    });

    test('should have performance configuration', () => {
      assert.ok(mobileConfig.performance.firstContentfulPaint);
      assert.equal(mobileConfig.performance.firstContentfulPaint, 3000);
      assert.ok(mobileConfig.performance.imageOptimization);
    });
  });

  describe('parseConfig()', () => {
    test('should parse valid config JSON', () => {
      const json = serializeConfig(mobileConfig);
      const parsed = parseConfig(json);
      assert.deepEqual(parsed, mobileConfig);
    });

    test('should throw on invalid JSON', () => {
      assert.throws(() => {
        parseConfig('{ invalid json }');
      }, /Failed to parse config/);
    });

    test('should throw on non-string input', () => {
      assert.throws(() => {
        parseConfig(mobileConfig);
      }, /Config must be a JSON string/);
    });

    test('should throw when missing required keys', () => {
      const incomplete = { breakpoints: mobileConfig.breakpoints };
      const json = JSON.stringify(incomplete);
      assert.throws(() => {
        parseConfig(json);
      }, /Invalid config structure/);
    });

    test('should throw when breakpoints missing', () => {
      const invalid = { ...mobileConfig };
      delete invalid.breakpoints;
      const json = JSON.stringify(invalid);
      assert.throws(() => {
        parseConfig(json);
      }, /Invalid config structure/);
    });

    test('should throw when breakpoint values are invalid', () => {
      const invalid = JSON.stringify({
        ...mobileConfig,
        breakpoints: { ...mobileConfig.breakpoints, sm: -1 }
      });
      assert.throws(() => {
        parseConfig(invalid);
      }, /breakpoint.*must be a positive number/i);
    });

    test('should throw when touch targets < 44', () => {
      const invalid = JSON.stringify({
        ...mobileConfig,
        touchTargets: { minimum: 40, standard: 48, large: 56 }
      });
      assert.throws(() => {
        parseConfig(invalid);
      }, /must be >= 44/i);
    });
  });

  describe('serializeConfig()', () => {
    test('should serialize valid config to JSON', () => {
      const json = serializeConfig(mobileConfig);
      assert.equal(typeof json, 'string');
      assert.ok(json.includes('"breakpoints"'));
      assert.ok(json.includes('"touchTargets"'));
    });

    test('should format JSON with indentation', () => {
      const json = serializeConfig(mobileConfig);
      const lines = json.split('\n');
      assert.ok(lines.length > 1, 'JSON should be formatted with multiple lines');
    });

    test('should throw on invalid config', () => {
      const invalid = { incomplete: true };
      assert.throws(() => {
        serializeConfig(invalid);
      }, /Cannot serialize invalid config/);
    });

    test('should produce valid JSON that parses back', () => {
      const json = serializeConfig(mobileConfig);
      const parsed = JSON.parse(json);
      assert.ok(parsed.breakpoints);
      assert.ok(parsed.touchTargets);
    });
  });

  describe('Round-trip Validation', () => {
    test('should validate round-trip property: parse(serialize(config)) == config', () => {
      const isValid = validateRoundTrip(mobileConfig);
      assert.equal(isValid, true);
    });

    test('should handle round-trip with cloned config', () => {
      const cloned = cloneConfig(mobileConfig);
      const isValid = validateRoundTrip(cloned);
      assert.equal(isValid, true);
    });

    test('should return false for invalid config in round-trip', () => {
      const invalid = { incomplete: true };
      const isValid = validateRoundTrip(invalid);
      assert.equal(isValid, false);
    });

    test('should preserve all nested values in round-trip', () => {
      const serialized = serializeConfig(mobileConfig);
      const parsed = parseConfig(serialized);

      // Deep check specific values
      assert.equal(parsed.breakpoints.sm, 640);
      assert.equal(parsed.touchTargets.minimum, 44);
      assert.equal(parsed.animation.navDrawer.duration, 300);
      assert.equal(parsed.performance.firstContentfulPaint, 3000);
    });
  });

  describe('getConfigValue()', () => {
    test('should retrieve top-level values', () => {
      const breakpoints = getConfigValue(mobileConfig, 'breakpoints');
      assert.deepEqual(breakpoints, mobileConfig.breakpoints);
    });

    test('should retrieve nested values with dot notation', () => {
      const smBreakpoint = getConfigValue(mobileConfig, 'breakpoints.sm');
      assert.equal(smBreakpoint, 640);
    });

    test('should retrieve deeply nested values', () => {
      const duration = getConfigValue(mobileConfig, 'animation.navDrawer.duration');
      assert.equal(duration, 300);
    });

    test('should return undefined for non-existent paths', () => {
      const value = getConfigValue(mobileConfig, 'nonexistent.path');
      assert.equal(value, undefined);
    });

    test('should return undefined for partial invalid paths', () => {
      const value = getConfigValue(mobileConfig, 'breakpoints.nonexistent');
      assert.equal(value, undefined);
    });
  });

  describe('cloneConfig()', () => {
    test('should create deep copy of config', () => {
      const cloned = cloneConfig(mobileConfig);
      assert.deepEqual(cloned, mobileConfig);
    });

    test('should not reference same objects', () => {
      const cloned = cloneConfig(mobileConfig);
      assert.notEqual(cloned, mobileConfig);
      assert.notEqual(cloned.breakpoints, mobileConfig.breakpoints);
    });

    test('should allow modifying clone without affecting original', () => {
      const cloned = cloneConfig(mobileConfig);
      cloned.breakpoints.sm = 480;
      assert.equal(mobileConfig.breakpoints.sm, 640);
      assert.equal(cloned.breakpoints.sm, 480);
    });
  });

  describe('Property 10: Responsive Breakpoints Use Correct Pixel Values', () => {
    test('all breakpoint values should be from configured set', () => {
      const expectedBreakpoints = [640, 768, 1024, 1280, 1536];
      const actualBreakpoints = Object.values(mobileConfig.breakpoints);
      
      for (const bp of actualBreakpoints) {
        assert.ok(
          expectedBreakpoints.includes(bp),
          `Breakpoint ${bp} not in expected set: ${expectedBreakpoints}`
        );
      }
    });

    test('breakpoints should be in ascending order', () => {
      const bps = Object.values(mobileConfig.breakpoints);
      for (let i = 1; i < bps.length; i++) {
        assert.ok(bps[i] > bps[i - 1], `Breakpoints should be ascending: ${bps}`);
      }
    });

    test('breakpoints should all be positive integers', () => {
      for (const [name, value] of Object.entries(mobileConfig.breakpoints)) {
        assert.equal(Number.isInteger(value), true, `${name} should be integer`);
        assert.ok(value > 0, `${name} should be positive`);
      }
    });
  });
});
