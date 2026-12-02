import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampListenerPoint,
  computeSpatialTelemetry,
  MAX_LISTENER_RADIUS,
  project3DPoint,
  sampleWaveElevation,
} from './acoustics';
import {
  calculateReservationTotal,
  generateReservationCode,
  HARDWARE_FINISH_LIST,
  validateReservationForm,
} from './reservation';

test('clampListenerPoint constrains coordinates within acoustic stage radius', () => {
  const inside = clampListenerPoint(0.25, -0.4);
  assert.equal(inside.x, 0.25);
  assert.equal(inside.y, -0.4);

  const outside = clampListenerPoint(2.0, 2.0);
  const radius = Math.hypot(outside.x, outside.y);
  assert.ok(radius <= MAX_LISTENER_RADIUS + 0.002);
  assert.ok(outside.x > 0 && outside.y > 0);

  const invalid = clampListenerPoint(Number.NaN, Number.POSITIVE_INFINITY);
  assert.equal(invalid.x, 0);
  assert.equal(invalid.y, 0);
});

test('computeSpatialTelemetry returns anchored specs and dynamic listener panning', () => {
  const center = computeSpatialTelemetry('studio-flat', { x: 0, y: 0 });
  assert.equal(center.latencyMs, 4.2);
  assert.equal(center.fieldDegrees, 360);
  assert.equal(center.driverSpec, '45mm Beryllium');
  assert.equal(center.azimuthDeg, 0);
  assert.equal(center.leftGainDb, 0);
  assert.equal(center.rightGainDb, 0);
  assert.equal(center.bands.length, 6);

  const rightListener = computeSpatialTelemetry('cinema-360', { x: 0.75, y: 0 });
  assert.equal(rightListener.azimuthDeg, 90);
  assert.ok(rightListener.rightGainDb > 0);
  assert.ok(rightListener.leftGainDb < 0);
  assert.ok(rightListener.focalDepthM > center.focalDepthM);

  const subBass = computeSpatialTelemetry('sub-bass-pulse', { x: 0, y: 0 });
  assert.ok(subBass.bands[0].level > center.bands[0].level);
});

test('project3DPoint and sampleWaveElevation produce finite, responsive values', () => {
  const origin = project3DPoint(0, 0, 0, 0.4, 0.2, 520, 400, 300);
  assert.equal(origin.x, 400);
  assert.equal(origin.y, 300);
  assert.ok(origin.scale > 0);

  const calm = sampleWaveElevation(0.5, 0.7, 1.2, 'studio-flat', { x: 0, y: 0 }, 0);
  const scrolling = sampleWaveElevation(0.5, 0.7, 1.2, 'studio-flat', { x: 0, y: 0 }, 1.5);
  assert.ok(Number.isFinite(calm));
  assert.ok(Math.abs(scrolling) >= Math.abs(calm));
});

test('reservation form validation rejects invalid input and accepts valid data', () => {
  const invalid = validateReservationForm({
    fullName: 'A',
    email: 'not-an-email',
    finishId: 'obsidian-carbon',
    quantity: 5,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.quantity);

  const valid = validateReservationForm({
    fullName: 'Elena Vance',
    email: 'elena@aether-audio.io',
    finishId: 'solar-amber',
    quantity: 2,
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('reservation pricing and deterministic code generation work reliably', () => {
  assert.equal(HARDWARE_FINISH_LIST.length, 3);
  assert.equal(calculateReservationTotal(1), 349);
  assert.equal(calculateReservationTotal(3), 1047);

  const codeA = generateReservationCode('elena@aether.io', 'raw-titanium');
  const codeB = generateReservationCode('ELENA@AETHER.IO ', 'raw-titanium');
  assert.equal(codeA, codeB);
  assert.match(codeA, /^AET-TI-\d{4}$/);
});
