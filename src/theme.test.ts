import { describe, it, expect } from 'vitest';
import { theme, horizonColors, dataGridPremiumStyles } from './theme';

describe('theme', () => {
  it('is a valid MUI theme object', () => {
    expect(theme).toBeDefined();
    expect(theme.palette).toBeDefined();
    expect(theme.typography).toBeDefined();
    expect(theme.components).toBeDefined();
  });

  it('has light mode palette', () => {
    expect(theme.palette.mode).toBe('light');
  });

  it('has primary color defined', () => {
    expect(theme.palette.primary.main).toBe('#1976D2');
  });

  it('has border radius of 12', () => {
    expect(theme.shape.borderRadius).toBe(12);
  });
});

describe('horizonColors', () => {
  it('exports critical color', () => {
    expect(horizonColors.critical).toBeDefined();
  });

  it('exports criticalLight color', () => {
    expect(horizonColors.criticalLight).toBeDefined();
  });

  it('exports approaching color', () => {
    expect(horizonColors.approaching).toBeDefined();
  });

  it('exports approachingLight color', () => {
    expect(horizonColors.approachingLight).toBeDefined();
  });

  it('exports future color', () => {
    expect(horizonColors.future).toBeDefined();
  });

  it('exports futureLight color', () => {
    expect(horizonColors.futureLight).toBeDefined();
  });

  it('exports new color', () => {
    expect(horizonColors.new).toBeDefined();
  });

  it('exports newLight color', () => {
    expect(horizonColors.newLight).toBeDefined();
  });
});

describe('dataGridPremiumStyles', () => {
  it('has border: none', () => {
    expect(dataGridPremiumStyles.border).toBe('none');
  });

  it('has column header styles', () => {
    expect(dataGridPremiumStyles['& .MuiDataGrid-columnHeaders']).toBeDefined();
  });

  it('has row styles with 58px height', () => {
    const rowStyles = dataGridPremiumStyles['& .MuiDataGrid-row'];
    expect(rowStyles).toBeDefined();
    expect(rowStyles.minHeight).toBe('58px !important');
  });

  it('hides column separators', () => {
    const separatorStyles = dataGridPremiumStyles['& .MuiDataGrid-columnSeparator'];
    expect(separatorStyles).toBeDefined();
    expect(separatorStyles.display).toBe('none');
  });
});
