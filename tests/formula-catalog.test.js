import test from 'node:test';
import assert from 'node:assert/strict';
import { formulaCatalog, catalogByKind, findFormula, catalogStats } from '../public/formula-catalog.js';
import { validateFormulaTree } from '../public/formula-engine.js';

test('catalog has at least 54 formulas and no duplicates', () => {
  assert.ok(formulaCatalog.length >= 54);
  const ids = new Set(formulaCatalog.map(f => f.id));
  assert.equal(ids.size, formulaCatalog.length, 'duplicate id');
});

test('every formula validates and has a description', () => {
  for (const f of formulaCatalog) {
    assert.equal(validateFormulaTree(f.root), null, f.id);
    assert.ok(f.description && f.description.length, f.id);
  }
});

test('catalogStats matches catalog', () => {
  assert.equal(catalogStats.total, formulaCatalog.length);
  assert.equal(catalogStats.bottom2, formulaCatalog.filter(f => f.kind === 'bottom2').length);
  assert.equal(catalogStats.top3, formulaCatalog.filter(f => f.kind === 'top3').length);
  assert.equal(catalogStats.static, formulaCatalog.filter(f => typeof f.base === 'number').length);
});

test('catalogByKind filters correctly', () => {
  assert.equal(catalogByKind('bottom2').length, catalogStats.bottom2);
  assert.equal(catalogByKind('top3').length, catalogStats.top3);
  assert.equal(catalogByKind('all').length, catalogStats.total);
});

test('findFormula returns exact match or null', () => {
  const f01 = findFormula('f01');
  assert.ok(f01 && f01.name === 'หน่วยล่าสุดบวก 3');
  assert.equal(findFormula('ไม่มี'), null);
});

test('static formulas have base as number and no steps', () => {
  for (const f of formulaCatalog) {
    if (typeof f.base === 'number') {
      assert.equal(f.steps.length, 0, f.id);
      assert.equal(f.base, f.root.value, f.id);
    }
  }
});
