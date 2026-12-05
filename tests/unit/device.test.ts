import { describe, expect, it } from 'vitest';
import {
  classifyDevice,
  needsUpright,
  orientationOf,
  uiUnit,
  type DeviceProbe,
} from '../../src/platform/device';

const probe = (p: Partial<DeviceProbe>): DeviceProbe => ({
  finePrimary: false,
  touch: true,
  screenW: 390,
  screenH: 844,
  override: null,
  ...p,
});

describe('device class (D35)', () => {
  it('a touch screen with a short side under 600 is a phone, either way round', () => {
    expect(classifyDevice(probe({}))).toBe('phone');
    expect(classifyDevice(probe({ screenW: 844, screenH: 390 }))).toBe('phone');
    expect(classifyDevice(probe({ screenW: 320, screenH: 568 }))).toBe('phone');
    expect(classifyDevice(probe({ screenW: 599, screenH: 900 }))).toBe('phone');
  });
  it('a touch screen with a short side of 600 or more is a tablet', () => {
    expect(classifyDevice(probe({ screenW: 600, screenH: 960 }))).toBe('tablet');
    expect(classifyDevice(probe({ screenW: 1024, screenH: 768 }))).toBe('tablet');
  });
  it('a fine hovering primary pointer is a desktop, even with a touch screen', () => {
    expect(classifyDevice(probe({ finePrimary: true, screenW: 1440, screenH: 900 }))).toBe(
      'desktop',
    );
    expect(classifyDevice(probe({ finePrimary: true, screenW: 500, screenH: 400 }))).toBe(
      'desktop',
    );
  });
  it('no touch at all is a desktop, whatever the size', () => {
    expect(classifyDevice(probe({ touch: false, screenW: 400, screenH: 300 }))).toBe('desktop');
  });
  it('?device= overrides the rule; an unknown value is ignored', () => {
    expect(classifyDevice(probe({ override: 'tablet' }))).toBe('tablet');
    expect(classifyDevice(probe({ finePrimary: true, override: 'phone' }))).toBe('phone');
    expect(classifyDevice(probe({ override: 'watch' }))).toBe('phone');
  });
});

describe('orientation', () => {
  it('reads the screen orientation type first', () => {
    expect(orientationOf('landscape-primary', 390, 844)).toBe('landscape');
    expect(orientationOf('portrait-secondary', 844, 390)).toBe('portrait');
  });
  it('uses the old iOS angle when there is no orientation type', () => {
    expect(orientationOf(undefined, 390, 844, 90)).toBe('landscape');
    expect(orientationOf(undefined, 390, 844, -90)).toBe('landscape');
    expect(orientationOf(undefined, 390, 844, 0)).toBe('portrait');
  });
  it('falls back to the screen size, never the window', () => {
    expect(orientationOf(undefined, 844, 390)).toBe('landscape');
    expect(orientationOf(undefined, 390, 844)).toBe('portrait');
    expect(orientationOf(undefined, 500, 500)).toBe('portrait');
  });
  it('only a sideways phone needs the upright card', () => {
    expect(needsUpright('phone', 'landscape')).toBe(true);
    expect(needsUpright('phone', 'portrait')).toBe(false);
    expect(needsUpright('tablet', 'landscape')).toBe(false);
    expect(needsUpright('desktop', 'landscape')).toBe(false);
  });
});

describe('UI unit', () => {
  it('holds the canvas unit between 2 and 3 CSS px', () => {
    expect(uiUnit(1)).toBe(2);
    expect(uiUnit(2)).toBe(2);
    expect(uiUnit(2.25)).toBe(2.25);
    expect(uiUnit(5)).toBe(3);
  });
});
