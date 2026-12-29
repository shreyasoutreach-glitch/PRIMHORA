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
    if (!effect) return;

    const scroll = THREE.MathUtils.clamp(scrollRef.current, 0, 1);
    const targetDistance = THREE.MathUtils.lerp(5.1, 6.0, scroll);

    // DepthOfFieldEffect exposes focusDistance on its CoC material. Damping
    // this value ties the focal plane to page scroll without recreating effects.
    const coc = effect.cocMaterial;
    coc.focusDistance = THREE.MathUtils.damp(
      coc.focusDistance,
      targetDistance,
      3.5,
      delta
    );
  });

  return (
    <DepthOfField
      ref={dofRef}
      focusDistance={5.1}
      focalLength={0.04}
      bokehScale={3.0}
      height={480}
    />
  );
}

function AtmosphereScene({
  scrollRef,
}: {
  scrollRef: React.MutableRefObject<number>;
}) {
  const edgeAberration = useMemo(() => new THREE.Vector2(0.0006, 0.0006), []);

  return (
    <>
      <RendererGrade />
      <ambientLight intensity={0.12} />

      {/* Sparse emissive accents are the only values above the bloom threshold. */}
      <mesh position={[1.6, 0.8, -1.5]}>
        <icosahedronGeometry args={[0.22, 2]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#8b5cf6"
          emissiveIntensity={1.65}
          roughness={0.34}
          metalness={0.16}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[-1.7, -0.9, -2.1]}>
        <sphereGeometry args={[0.13, 32, 32]} />
        <meshStandardMaterial
          color="#67e8f9"
          emissive="#22d3ee"
          emissiveIntensity={1.35}
          roughness={0.28}
          toneMapped={false}
        />
      </mesh>

      <EffectComposer multisampling={0}>
        <HueSaturation
          blendFunction={BlendFunction.NORMAL}
          hue={0}
          saturation={-0.035}
        />
        <BrightnessContrast
          blendFunction={BlendFunction.NORMAL}
          brightness={0.008}
          contrast={0.08}
        />
        <Bloom
          intensity={0.65}
          luminanceThreshold={1.1}
          luminanceSmoothing={0.25}
          mipmapBlur
          radius={0.72}
        />
        <ScrollFocalPlane scrollRef={scrollRef} />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={edgeAberration}
          radialModulation
          modulationOffset={0.35}
        />
        <Vignette eskil={false} offset={0.25} darkness={0.55} />
      </EffectComposer>
    </>
  );
}

export default function CinematicPostProcessing() {
  const scrollRef = useRef(0);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollRef.current = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  return (
    <div className="cinematic-atmosphere" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 4], fov: 42, near: 0.1, far: 20 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <AtmosphereScene scrollRef={scrollRef} />
      </Canvas>
    </div>
  );
}
