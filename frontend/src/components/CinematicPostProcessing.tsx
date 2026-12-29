import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  BrightnessContrast,
  ChromaticAberration,
  DepthOfField,
  EffectComposer,
  HueSaturation,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import type { DepthOfFieldEffect } from "postprocessing";
import * as THREE from "three";

/**
 * Atmospheric optical treatment for PRIMHORA.
 *
 * The interface remains DOM-rendered and sharp. The transparent WebGL layer
 * supplies the grade, emissive bloom, restrained edge aberration, vignette and
 * scroll-linked depth-of-field for its ambient scene.
 */
function RendererGrade() {
  const { gl } = useThree();

  useEffect(() => {
    const previousToneMapping = gl.toneMapping;
    const previousExposure = gl.toneMappingExposure;
    const previousOutputColorSpace = gl.outputColorSpace;

    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.outputColorSpace = THREE.SRGBColorSpace;

    return () => {
      gl.toneMapping = previousToneMapping;
      gl.toneMappingExposure = previousExposure;
      gl.outputColorSpace = previousOutputColorSpace;
    };
  }, [gl]);

  return null;
}

function ScrollFocalPlane({
  scrollRef,
}: {
  scrollRef: React.MutableRefObject<number>;
}) {
  const dofRef = useRef<DepthOfFieldEffect>(null);

  useFrame((_, delta) => {
    const effect = dofRef.current;
    if (!effect) r¶»§q«^