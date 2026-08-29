import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';

describe('molecules.css', () => {
  it('has no typos in CSS variable names', () => {
    const css = readFileSync('src/components/molecules/molecules.css', 'utf8');
    // The typo --ev-card-selected-boder should not exist
    expect(css).not.toContain('--ev-card-selected-boder');
    // The correct spelling should exist
    expect(css).toContain('--ev-card-selected-border');
  });
});
