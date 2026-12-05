import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  clamp01,
  computeChoreographyState,
  getActiveSectionIndex,
  wrapDeg,
} from './scrollChoreography';

test('clamp01 bounds invalid and out-of-range inputs', () => {
  assert.equal(clamp01(-0.4), 0);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(clamp01(0.42), 0.42);
});

test('wrapDeg normalizes continuous unwrapped azimuths to 0..359', () => {
  assert.equal(wrapDeg(218), 218);
  assert.equal(wrapDeg(518), 158);
  assert.equal(wrapDeg(561), 201);
  assert.equal(wrapDeg(-25), 335);
});

test('hero, service chapters, colour change, and inspection camera views match reference landmarks', () => {
  const hero = computeChoreographyState(0);
  assert.equal(hero.activeSectionIndex, 0);
  assert.equal(hero.camera.displayAzimuthDeg, 218);
  assert.equal(hero.telemetry.paintLabel, 'OBSIDIAN · GLOSS');
  assert.equal(hero.heroWordmarkOpacity, 1);

  const correctionStart = computeChoreographyState(0.17);
  assert.equal(correctionStart.activeSectionIndex, 1);
  assert.equal(correctionStart.telemetry.paintLabel, 'AS IT ARRIVED · HAZED');
  assert.ok(correctionStart.camera.panX < -0.5, 'car should frame on the right opposite left text');

  const correctionEnd = computeChoreographyState(0.28);
  assert.equal(correctionEnd.camera.displayAzimuthDeg, 266);
  assert.equal(correctionEnd.paint.sweepKind, 'correction');
  assert.ok(correctionEnd.paint.sweepProgress > 0.85);
  assert.equal(correctionEnd.telemetry.paintLabel, 'OBSIDIAN · GLOSS');

  const ceramic = computeChoreographyState(0.45);
  assert.equal(ceramic.activeSectionIndex, 2);
  assert.ok(ceramic.camera.panX > 0.5, 'car should frame on the left opposite right text');
  assert.equal(ceramic.paint.sweepKind, 'ceramic');

  const film = computeChoreographyState(0.68);
  assert.equal(film.activeSectionIndex, 3);
  assert.equal(film.camera.displayAzimuthDeg, 335);
  assert.equal(film.paint.sweepKind, 'film');
  assert.equal(film.telemetry.paintLabel, 'OBSIDIAN · STEALTH FILM');

  const colour = computeChoreographyState(0.84, SITE_CONFIG.colourOptions[2]); // Papaya
  assert.equal(colour.activeSectionIndex, 4);
  assert.equal(colour.telemetry.paintLabel, 'PAPAYA');
  assert.equal(colour.paint.colorB, SITE_CONFIG.colourOptions[2].hex);

  const inspection = computeChoreographyState(1.0);
  assert.equal(inspection.activeSectionIndex, 5);
  assert.equal(inspection.camera.displayAzimuthDeg, 201);
});

test('deterministic reverse scrolling returns identical state', () => {
  const forward = computeChoreographyState(0.24);
  // Simulate jumping forward to 0.9 and scrolling back to 0.24
  computeChoreographyState(0.9);
  const reversed = computeChoreographyState(0.24);
  assert.deepEqual(reversed, forward);
});

test('narrow viewport reframes camera distance and horizontal pan cleanly', () => {
  const desktop = computeChoreographyState(0.24, SITE_CONFIG.colourOptions[0], false);
  const mobile = computeChoreographyState(0.24, SITE_CONFIG.colourOptions[0], true);
  assert.ok(mobile.camera.distance > desktop.camera.distance);
  assert.ok(Math.abs(mobile.camera.panX) < Math.abs(desktop.camera.panX));
});

test('section indices progress monotonically across scroll range', () => {
  const samples = [0, 0.16, 0.42, 0.62, 0.82, 0.96].map(getActiveSectionIndex);
  assert.deepEqual(samples, [0, 1, 2, 3, 4, 5]);
});
