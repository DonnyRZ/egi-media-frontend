"use client";

import { useRef } from "react";
import type { MouseEvent, PointerEvent, WheelEvent } from "react";

export function useCarouselGestures(move: (direction: number) => void) {
  const start = useRef<{ x: number; y: number; horizontal: boolean } | null>(null);
  const swiped = useRef(false);
  const wheel = useRef({ distance: 0, time: 0, moved: 0 });
  const onWheel = (event: WheelEvent) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const now = Date.now();
    if (now - wheel.current.time > 300) wheel.current.distance = 0;
    wheel.current.time = now;
    wheel.current.distance += event.deltaX;
    if (Math.abs(wheel.current.distance) >= 40 && now - wheel.current.moved > 500) {
      move(wheel.current.distance > 0 ? 1 : -1);
      wheel.current = { distance: 0, time: now, moved: now };
    }
  };
  const onPointerDown = (event: PointerEvent) => {
    if (event.isPrimary === false || (event.button !== undefined && event.button !== 0)) return;
    start.current = { x: event.clientX, y: event.clientY, horizontal: false }; swiped.current = false;
  };
  const onPointerMove = (event: PointerEvent) => {
    const initial = start.current; if (!initial) return;
    const dx = event.clientX - initial.x, dy = event.clientY - initial.y;
    if (!initial.horizontal && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { start.current = null; return; }
    if (Math.abs(dx) < 8) return;
    initial.horizontal = true; swiped.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (event.cancelable) event.preventDefault();
  };
  const onPointerUp = (event: PointerEvent) => {
    if (start.current && Math.abs(event.clientX - start.current.x) > 50 && Math.abs(event.clientY - start.current.y) < 50) {
      swiped.current = true; move(event.clientX < start.current.x ? 1 : -1);
    }
    start.current = null;
  };
  const onClickCapture = (event: MouseEvent) => {
    if (swiped.current) { event.preventDefault(); event.stopPropagation(); swiped.current = false; }
  };
  return { onWheel, onPointerDown, onPointerMove, onPointerUp, onClickCapture,
    onPointerCancel: () => { start.current = null; }, onDragStart: (event: MouseEvent) => event.preventDefault() };
}
