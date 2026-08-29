import { describe, expect, it } from 'vitest';
import { loadPersisted, type StorageLike } from './ThemeProvider';
import { DEFAULT_PRESET } from './presets';

function fakeStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
  };
}

describe('loadPersisted', () => {
  const storageKey = 'test-theme-key';
  const legacyKeys = ['test-legacy-key'];

  it('returns default preset when no storage exists', () => {
    const storage = fakeStorage();
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('light');
  });

  it('returns persisted state when all required fields are present', () => {
    const validState = {
      brand: DEFAULT_PRESET,
      appearance: 'dark' as const,
    };
    const storage = fakeStorage({ [storageKey]: JSON.stringify(validState) });
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('dark');
  });

  it('returns default preset when grayTint is missing from persisted state', () => {
    const incompleteState = {
      brand: {
        ...DEFAULT_PRESET,
        grayTint: undefined as any,
      },
      appearance: 'light' as const,
    };
    const storage = fakeStorage({ [storageKey]: JSON.stringify(incompleteState) });
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('light');
  });

  it('returns default preset when radius is missing from persisted state', () => {
    const incompleteState = {
      brand: {
        ...DEFAULT_PRESET,
        radius: undefined as any,
      },
      appearance: 'light' as const,
    };
    const storage = fakeStorage({ [storageKey]: JSON.stringify(incompleteState) });
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('light');
  });

  it('returns default preset when scaling is missing from persisted state', () => {
    const incompleteState = {
      brand: {
        ...DEFAULT_PRESET,
        scaling: undefined as any,
      },
      appearance: 'light' as const,
    };
    const storage = fakeStorage({ [storageKey]: JSON.stringify(incompleteState) });
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('light');
  });

  it('returns default preset when fontFamily is missing from persisted state', () => {
    const incompleteState = {
      brand: {
        ...DEFAULT_PRESET,
        fontFamily: undefined as any,
      },
      appearance: 'light' as const,
    };
    const storage = fakeStorage({ [storageKey]: JSON.stringify(incompleteState) });
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('light');
  });

  it('returns default preset when panelStyle is missing from persisted state', () => {
    const incompleteState = {
      brand: {
        ...DEFAULT_PRESET,
        panelStyle: undefined as any,
      },
      appearance: 'light' as const,
    };
    const storage = fakeStorage({ [storageKey]: JSON.stringify(incompleteState) });
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('light');
  });

  it('returns default preset when accentHex is missing from persisted state', () => {
    const incompleteState = {
      brand: {
        ...DEFAULT_PRESET,
        accentHex: undefined as any,
      },
      appearance: 'light' as const,
    };
    const storage = fakeStorage({ [storageKey]: JSON.stringify(incompleteState) });
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('light');
  });

  it('checks legacy keys when storage key is empty', () => {
    const validState = {
      brand: DEFAULT_PRESET,
      appearance: 'dark' as const,
    };
    const storage = fakeStorage({ [legacyKeys[0]]: JSON.stringify(validState) });
    const result = loadPersisted('', legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('dark');
  });

  it('returns default preset when JSON is corrupt', () => {
    const storage = fakeStorage({ [storageKey]: 'invalid json' });
    const result = loadPersisted(storageKey, legacyKeys, DEFAULT_PRESET, storage);
    expect(result.brand).toEqual(DEFAULT_PRESET);
    expect(result.appearance).toBe('light');
  });

  it('loads different state when storageKey changes (library switch)', () => {
    const voltState = {
      brand: { ...DEFAULT_PRESET, name: 'Volt Custom', accentHex: '#00c16a' },
      appearance: 'dark' as const,
    };
    const atlasState = {
      brand: { ...DEFAULT_PRESET, name: 'Atlas Custom', accentHex: '#3b82f6' },
      appearance: 'light' as const,
    };
    const storage = fakeStorage({
      'prism-ui-theme:volt': JSON.stringify(voltState),
      'prism-ui-theme:atlas-web': JSON.stringify(atlasState),
    });

    const voltResult = loadPersisted('prism-ui-theme:volt', [], DEFAULT_PRESET, storage);
    expect(voltResult.brand.name).toBe('Volt Custom');
    expect(voltResult.appearance).toBe('dark');

    const atlasResult = loadPersisted('prism-ui-theme:atlas-web', [], DEFAULT_PRESET, storage);
    expect(atlasResult.brand.name).toBe('Atlas Custom');
    expect(atlasResult.appearance).toBe('light');
  });
});
