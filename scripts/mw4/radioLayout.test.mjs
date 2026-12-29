import assert from 'node:assert/strict';
import test from 'node:test';

const dataset = {};
const testWindow = new EventTarget();

globalThis.document = { documentElement: { dataset } };
globalThis.window = testWindow;

const { getCurrentRadioLayoutRequest, requestCompactRadio, updateRadioPanel } = await import('../../src/utils/radioLayout.ts');

test('compact sections allow expansion without locking the controls on repeated requests', () => {
  const compact = { compact: true, align: 'right' };
  const normal = { compact: false, align: 'right' };
  const initial = { ...normal, collapsed: false, manuallyCollapsed: false };
  const small = updateRadioPanel(initial, compact);
  assert.equal(small.collapsed, true);

  const opened = updateRadioPanel(small, 'toggle');
  assert.equal(opened.collapsed, false);
  assert.equal(updateRadioPanel(opened, compact).collapsed, false);
  assert.equal(updateRadioPanel(updateRadioPanel(opened, normal), compact).collapsed, true);

  const closed = updateRadioPanel(opened, 'toggle');
  assert.equal(updateRadioPanel(closed, normal).collapsed, true);
  assert.equal(updateRadioPanel(closed, 'toggle').collapsed, false);
});

test('keeps the radio compact until every visible section releases its request', () => {
  requestCompactRadio(true, 'right', 'deployment');
  requestCompactRadio(false, 'left', 'armory');

  assert.equal(dataset.dmzRadioCompact, 'right');
  assert.deepEqual(getCurrentRadioLayoutRequest(), { compact: true, align: 'right' });

  requestCompactRadio(true, 'left', 'armory');
  assert.equal(dataset.dmzRadioCompact, 'left');

  requestCompactRadio(false, 'left', 'armory');
  assert.equal(dataset.dmzRadioCompact, 'right');

  requestCompactRadio(false, 'right', 'deployment');
  assert.equal(dataset.dmzRadioCompact, undefined);
  assert.deepEqual(getCurrentRadioLayoutRequest(), { compact: false, align: 'right' });
});
