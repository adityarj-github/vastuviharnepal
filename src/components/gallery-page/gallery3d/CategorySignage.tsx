"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { GALLERY_DIMS } from "./constants";

interface CategorySignageProps {
  title: string;
  angle: number;
  maxWidth?: number;
}

function createChamferedPlaqueShape(width: number, height: number, chamfer: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const c = Math.min(chamfer, hw * 0.45, hh * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + c, -hh);
  shape.lineTo(hw - c, -hh);
  shape.lineTo(hw, -hh + c);
  shape.lineTo(hw, hh - c);
  shape.lineTo(hw - c, hh);
  shape.lineTo(-hw + c, hh);
  shape.lineTo(-hw, hh - c);
  shape.lineTo(-hw, -hh + c);
  shape.closePath();
  return shape;
}

function createSignageTextTexture(title: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle dark walnut gradient fill for plaque face
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#4A3426");
    grad.addColorStop(0.5, "#3B281D");
    grad.addColorStop(1, "#2F1F16");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle inner champagne-gold pinstripe
    ctx.strokeStyle = "rgba(200, 166, 106, 0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

    // Auto-fit category title text
    let fontSize = 58;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const maxTextWidth = canvas.width - 140;
    while (fontSize > 30) {
      ctx.font = `600 ${fontSize}px Georgia, "Times New Roman", serif`;
      if (ctx.measureText(title).width <= maxTextWidth) break;
      fontSize -= 2;
    }

    // Soft gold text shadow + warm champagne ivory text
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#F7E7C6";
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 + 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPlaqueGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    const grad = ctx.createRadialGradient(128, 64, 12, 128, 64, 120);
    grad.addColorStop(0.0, "rgba(255, 224, 150, 0.85)");
    grad.addColorStop(0.45, "rgba(255, 210, 122, 0.38)");
    grad.addColorStop(1.0, "rgba(255, 210, 122, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Architectural chamfered bronze/walnut category signage plaque with
 * champagne-gold trim and warm golden backlighting.
 */
export const CategorySignage = React.memo(function CategorySignage({
  title,
  angle,
  maxWidth = 2.4,
}: CategorySignageProps) {
  const width = Math.min(maxWidth, Math.max(1.75, 1.15 + title.length * 0.048));
  const height = 0.4;
  const chamfer = 0.095;

  const { backingGeom, trimGeom, textTexture, glowTexture } = useMemo(() => {
    const outerShape = createChamferedPlaqueShape(width + 0.04, height + 0.04, chamfer + 0.01);
    const trim = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.036,
      bevelEnabled: false,
    });

    const innerShape = createChamferedPlaqueShape(width, height, chamfer);
    const backing = new THREE.ExtrudeGeometry(innerShape, {
      depth: 0.046,
      bevelEnabled: false,
    });

    return {
      trimGeom: trim,
      backingGeom: backing,
      textTexture: createSignageTextTexture(title),
      glowTexture: createPlaqueGlowTexture(),
    };
  }, [title, width]);

  useEffect(() => {
    return () => {
      trimGeom.dispose();
      backingGeom.dispose();
      textTexture.dispose();
      glowTexture.dispose();
    };
  }, [trimGeom, backingGeom, textTexture, glowTexture]);

  const r = GALLERY_DIMS.frameMountRadius - 0.01;
  const x = Math.sin(angle) * r;
  const z = -Math.cos(angle) * r;
  const rotY = Math.atan2(-x, -z);

  return (
    <group position={[x, 3.0, z]} rotation={[0, rotY, 0]}>
      {/* Soft warm golden backlight halo behind plaque */}
      <mesh position={[0, 0, -0.004]} scale={[width + 0.55, height + 0.36, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={glowTexture}
          color="#FFD27A"
          transparent
          opacity={0.72}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Champagne-gold chamfered outer rim */}
      <mesh geometry={trimGeom}>
        <meshStandardMaterial color="#C8A66A" roughness={0.3} metalness={0.78} />
      </mesh>

      {/* Dark bronze plaque body */}
      <mesh geometry={backingGeom}>
        <meshStandardMaterial color="#3B281D" roughness={0.5} metalness={0.32} />
      </mesh>

      {/* Category title face */}
      <mesh position={[0, 0, 0.048]}>
        <planeGeometry args={[width - 0.14, height - 0.08]} />
        <meshStandardMaterial
          map={textTexture}
          roughness={0.42}
          metalness={0.18}
          emissive="#FFE4B5"
          emissiveMap={textTexture}
          emissiveIntensity={0.22}
        />
      </mesh>
    </group>
  );
});
