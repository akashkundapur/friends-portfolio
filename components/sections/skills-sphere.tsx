"use client";

import { useEffect, useRef } from "react";
import type { Skill } from "@/lib/types";

/** Spreads n points evenly over a sphere (a Fibonacci lattice). */
function spherePoints(n: number) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    return { x: Math.cos(golden * i) * ring, y: y * 0.85, z: Math.sin(golden * i) * ring };
  });
}

/**
 * A spinning cloud of skills made from ordinary HTML text: it stays crisp, selectable
 * and cheap, with no second WebGL canvas. Drag or hover to steer it.
 */
export function SkillsSphere({ skills }: { skills: Skill[] }) {
  const container = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const element = container.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = [...element.children] as HTMLElement[];
    const points = spherePoints(items.length);
    const speed = { x: 0.0016, y: 0.0042 };
    let frame = 0;
    element.dataset.spinning = "true";

    const draw = () => {
      const radius = element.clientWidth * 0.36;
      points.forEach((point, i) => {
        // Rotate around the vertical axis, then the horizontal one.
        const cosY = Math.cos(speed.y);
        const sinY = Math.sin(speed.y);
        const x = point.x * cosY - point.z * sinY;
        const z1 = point.x * sinY + point.z * cosY;
        const cosX = Math.cos(speed.x);
        const sinX = Math.sin(speed.x);
        const y = point.y * cosX - z1 * sinX;
        const z = point.y * sinX + z1 * cosX;
        Object.assign(point, { x, y, z });

        const depth = (z + 1) / 2; // 0 = back, 1 = front
        items[i].style.transform = `translate(-50%, -50%) translate(${x * radius}px, ${y * radius}px) scale(${0.6 + depth * 0.65})`;
        items[i].style.opacity = String(0.3 + depth * 0.7);
        items[i].style.zIndex = String(Math.round(depth * 100));
      });
      frame = requestAnimationFrame(draw);
    };

    const steer = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      speed.y = ((event.clientX - box.left) / box.width - 0.5) * -0.025;
      speed.x = ((event.clientY - box.top) / box.height - 0.5) * 0.025;
    };

    // Only animate while the sphere is on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    visibility.observe(element);
    element.addEventListener("pointermove", steer);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      element.removeEventListener("pointermove", steer);
      delete element.dataset.spinning;
      for (const item of items) item.removeAttribute("style");
    };
  }, [skills]);

  return (
    // Without motion this is a simple wrapped list; the effect switches it to a sphere.
    <ul
      ref={container}
      className="group relative mx-auto flex max-w-2xl touch-pan-y flex-wrap justify-center gap-3 data-spinning:block data-spinning:aspect-square sm:data-spinning:aspect-[5/4]"
    >
      {skills.map((skill) => (
        <li
          key={skill.id}
          title={`${skill.name}: ${skill.level}%`}
          className="glass rounded-full px-4 py-2 font-heading font-bold whitespace-nowrap select-none group-data-spinning:absolute group-data-spinning:top-1/2 group-data-spinning:left-1/2"
        >
          <span aria-hidden className="mr-1.5">
            {skill.icon}
          </span>
          {skill.name}
          <span className="sr-only">, {skill.level}%</span>
        </li>
      ))}
    </ul>
  );
}
