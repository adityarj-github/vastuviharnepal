"use client";

import { useEffect, useRef } from "react";
import styles from "./WhyUsSection.module.css";

const CELL = 28;
const TILE = CELL - 5;
const RADIUS = 94;
const MAX_LIFT = 19;

type Tile = { x: number; y: number; lift: number; velocity: number };

export function WhyUsHoverGrid({ light }: { light: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !card || !context) return;

    const hover = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const tiles = new Map<string, Tile>();
    const face = light ? "#175391" : "#e5f7ff";
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let previous = 0;
    let width = 0;
    let height = 0;

    const paint = (timestamp: number) => {
      frame = 0;
      const dt = previous ? Math.min((timestamp - previous) / 1000, 0.025) : 1 / 60;
      previous = timestamp;
      let x = -RADIUS;
      let y = -RADIUS;

      if (pointer) {
        const rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const pixelWidth = Math.round(width * dpr);
        const pixelHeight = Math.round(height * dpr);
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
          canvas.width = pixelWidth;
          canvas.height = pixelHeight;
        }
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        x = pointer.x - rect.left;
        y = pointer.y - rect.top;

        const lastRow = Math.min(Math.ceil(height / CELL) - 1, Math.floor((y + RADIUS) / CELL));
        const lastColumn = Math.min(Math.ceil(width / CELL) - 1, Math.floor((x + RADIUS) / CELL));
        for (let row = Math.max(0, Math.floor((y - RADIUS) / CELL)); row <= lastRow; row++) {
          for (let column = Math.max(0, Math.floor((x - RADIUS) / CELL)); column <= lastColumn; column++) {
            const key = `${column}:${row}`;
            const left = column * CELL + 2;
            const top = row * CELL + 2;
            if (!tiles.has(key) && Math.hypot(left + TILE / 2 - x, top + TILE / 2 - y) < RADIUS) {
              tiles.set(key, { x: left, y: top, lift: 0, velocity: 0 });
            }
          }
        }
      }

      context.clearRect(0, 0, width, height);
      let moving = false;

      for (const [key, tile] of tiles) {
        const distance = Math.hypot(tile.x + TILE / 2 - x, tile.y + TILE / 2 - y);
        const proximity = pointer ? Math.max(0, 1 - distance / RADIUS) : 0;
        const target = MAX_LIFT * proximity ** 1.35;
        tile.velocity = (tile.velocity + (target - tile.lift) * 300 * dt) * Math.exp(-14 * dt);
        tile.lift += tile.velocity * dt;

        if (Math.abs(target - tile.lift) > 0.06 || Math.abs(tile.velocity) > 0.15) {
          moving = true;
        } else {
          tile.lift = target;
          tile.velocity = 0;
          if (target === 0) {
            tiles.delete(key);
            continue;
          }
        }

        const top = tile.y - tile.lift;
        const strength = Math.min(1, Math.abs(tile.lift) / 12);
        context.fillStyle = "#061f49";
        context.globalAlpha = strength * 0.18;
        context.fillRect(tile.x + 2, tile.y + 3, TILE, TILE);

        context.fillStyle = face;
        context.globalAlpha = strength * 0.12;
        context.fillRect(tile.x, top + TILE, TILE, Math.max(0, tile.lift));
        context.globalAlpha = strength * 0.23;
        context.fillRect(tile.x, top, TILE, TILE);
        context.strokeStyle = face;
        context.globalAlpha = strength * 0.44;
        context.strokeRect(tile.x + 0.5, top + 0.5, TILE - 1, TILE - 1);
      }

      context.globalAlpha = 1;
      if (moving) frame = window.requestAnimationFrame(paint);
      else previous = 0;
    };

    function move(event: PointerEvent) {
      if (!hover.matches || event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = window.requestAnimationFrame(paint);
    }

    function leave() {
      if (!pointer) return;
      pointer = null;
      if (!frame) frame = window.requestAnimationFrame(paint);
    }

    const reset = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      pointer = null;
      tiles.clear();
      context.clearRect(0, 0, width, height);
    };

    card.addEventListener("pointerenter", move);
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", leave);
    card.addEventListener("pointercancel", leave);
    hover.addEventListener("change", reset);
    return () => {
      reset();
      card.removeEventListener("pointerenter", move);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
      card.removeEventListener("pointercancel", leave);
      hover.removeEventListener("change", reset);
    };
  }, [light]);

  return <canvas ref={canvasRef} className={styles.hoverGrid} aria-hidden="true" />;
}
