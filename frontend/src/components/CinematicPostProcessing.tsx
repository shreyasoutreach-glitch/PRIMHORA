import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  BrightnessContrast,
  ChromaticAberration,
  DepthOfField,
  EffectComposer,
  HueSaturation,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import * as THREE from "three";

/**
 * A tiny, non-interactive WebGL atmosphere layer. The React/HTML application
 * remains outside the composer so typography, tables and controls stay crisp.
 * Bloom is isolated to the emissive geometry in this scene.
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

function ScrollFocalPlane({ scrollRef }: { scrollRef: React.RefObject<number> }) {
  const dofRef = useRef<any>(null);

  useFrame(({ clock }) => {
    // The focus distance follows the active scroll position smoothly. A slow
    // oscillation is deliberately avoided: the focal plane should feel stable.
    const scroll = scrollRef.current ?? 0;
    const target = THREE.MathUtils.clamp(1.8 + scroll * 2.4, 1.8, 4.2);
    if (dofRef.current?.target) {
      dofRef.current.target.position.z = -target;
    }
    void clock;
  });

  return (
    <DepthOfField
      ref={dofRef}
      focusDistance={0.018}
      focalLength={0.04}
      bokehScale={3.0}
      height={480}
    />
  );
}

function AtmosphereScene({ scrollRef }: { scrollRef: React.RefObject<number> }) {
  const edgeMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#08090C"),
        transparent: true,
        opacity: 0.001,
        depthWrite: false,
      }),
    []
  );

  return (
    <>
      <RendererGrade />
      <ambientLight intensity={0.12} />
      <mesh position={[0, 0, -2]}>
        <sphereGeometry args={[1.1, 48, 48]} />
        <meshBasicMaterial color="#08090C" transparent opacity={0} />
      </mesh>

      {/* Sparse emissive accents are the only bloom sources. */}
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
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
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
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={new THREE.Vector2(0.0006, 0.0006)}
          radialModulation
          modulationOffset={0.35}
        />
        <Vignette eskil={false} offset={0.25} darkness={0.55} />
        <ScrollFocalPlane scrollRef={scrollRef} />
      </EffectComposer>
      <primitive object={edgeMaterial} dispose={null} />
    </>
  );
}

export default function CinematicPostProcessing() {
  const scrollRef = useRef(0);

  useEffect(() => {
    const updateScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRef.current = window.scrollY / max;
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
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#08090C", 0);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <Suspense fallback={null}>
          <AtmosphereScene scrollRef={scrollRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
