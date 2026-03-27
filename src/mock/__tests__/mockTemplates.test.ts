import { describe, it, expect } from 'vitest';
import { ANSWER_TEMPLATES, fillTemplate } from '../mockTemplates';

describe('ANSWER_TEMPLATES', () => {
  it('has at least 1 template', () => {
    expect(ANSWER_TEMPLATES.length).toBeGreaterThanOrEqual(1);
  });

  it('each template contains {{violationNumber}} placeholder', () => {
    for (const template of ANSWER_TEMPLATES) {
      expect(template).toContain('{{violationNumber}}');
    }
  });

  it('each template contains {{address}} placeholder', () => {
    for (const template of ANSWER_TEMPLATES) {
      expect(template).toContain('{{address}}');
    }
  });
});

describe('fillTemplate', () => {
  it('interpolates violationNumber', () => {
    const result = fillTemplate('12345678X', '123 Main St');
    expect(result).toContain('12345678X');
    expect(result).not.toContain('{{violationNumber}}');
  });

  it('interpolates address', () => {
    const result = fillTemplate('12345678X', '456 Broadway Ave');
    expect(result).toContain('456 Broadway Ave');
    expect(result).not.toContain('{{address}}');
  });

  it('handles special characters in address', () => {
    const result = fillTemplate('12345678X', '142-15 Rockaway Blvd, Jamaica, NY 11436');
    expect(result).toContain('142-15 Rockaway Blvd, Jamaica, NY 11436');
  });
});
