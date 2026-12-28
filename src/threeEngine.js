import * as THREE from 'three';

export function createThreeEngine(getCtx) {
  // Wrapper exposing ThreeEngine as standalone ES module
  return window.ThreeEngine;
}
