"use client";

import { useEffect, useRef } from "react";

export default function KaiSphere() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    let disposed = false;
    let teardown: (() => void) | undefined;
    const showFallback = () => {
      host.classList.remove("webgl-ready");
      canvas.style.display = "none";
    };

    // Load Three.js only after mount; server rendering always includes the portrait.
    void import("three").then((THREE) => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer> | undefined;
      let observer: ResizeObserver | undefined;
      let frame = 0;
      let failed = false;
      const resources = new Set<{ dispose(): void }>();
      const listeners = new AbortController();
      const track = <T extends { dispose(): void }>(resource: T): T => {
        resources.add(resource);
        return resource;
      };
      const fail = () => {
        failed = true;
        cancelAnimationFrame(frame);
        showFallback();
      };
      teardown = () => {
        cancelAnimationFrame(frame);
        observer?.disconnect();
        listeners.abort();
        resources.forEach((resource) => resource.dispose());
        renderer?.dispose();
        host.classList.remove("webgl-ready");
      };

      try {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
        let paused = reduce.matches;
        let time = 0, previous = 0, targetYaw = 0, targetPitch = 0;
        let dragging = false, px = 0, py = 0;
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
        const activeRenderer = renderer;
        canvas.style.display = "block";
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.35;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
        camera.position.set(0, 0, 5.6);
        scene.add(new THREE.HemisphereLight(0xffffff, 0xb0bad0, 2.7));
        const light = new THREE.DirectionalLight(0xfff8ee, 3.5);
        light.position.set(-3, 5, 5);
        scene.add(light);
        const fill = new THREE.DirectionalLight(0xbad1ff, 0.65);
        fill.position.set(4, 1, -2);
        scene.add(fill);

        const geometry = track(new THREE.SphereGeometry(1.1, 96, 64));
        const positions = geometry.attributes.position, uv = geometry.attributes.uv;
        // Preserve the original portrait projection and image bytes.
        for (let i = 0; i < positions.count; i++) {
          const x = positions.getX(i) / 1.1, y = positions.getY(i) / 1.1, z = positions.getZ(i) / 1.1;
          uv.setXY(i, 0.5 + Math.atan2(x, z) / Math.PI, 0.5 + Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI);
        }
        uv.needsUpdate = true;
        const texture = track(new THREE.TextureLoader().load("/kai.png", (loaded) => {
          if (disposed || failed) { loaded.dispose(); return; }
          render();
          if (!failed) host.classList.add("webgl-ready");
        }, undefined, () => { if (!disposed) fail(); }));
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
        const sphere = new THREE.Mesh(geometry, track(new THREE.MeshStandardMaterial({ map: texture, roughness: 0.58, metalness: 0.02 })));
        scene.add(sphere);

        const points = [];
        for (let i = 0; i <= 180; i++) {
          const a = i / 180 * Math.PI * 2;
          points.push(new THREE.Vector3(Math.cos(a) * 1.48, Math.sin(a) * 1.48, 0));
        }
        const orbit = new THREE.Group();
        orbit.add(new THREE.Line(track(new THREE.BufferGeometry().setFromPoints(points)), track(new THREE.LineBasicMaterial({ color: 0x7192bc, transparent: true, opacity: 0.24 }))));
        orbit.rotation.set(1.15, 0.25, -0.35);
        scene.add(orbit);
        const satellites = Array.from({ length: 3 }, () => {
          const chip = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.065, 0.025)), track(new THREE.MeshStandardMaterial({ color: 0x41659e, metalness: 0.45, roughness: 0.4 })));
          orbit.add(chip);
          return chip;
        });

        function render() {
          if (disposed || failed) return;
          const driftX = paused ? 0 : Math.sin(time * 0.055) * 0.09;
          const driftY = paused ? 0 : Math.cos(time * 0.055) * 0.055;
          sphere.position.set(driftX, driftY + 0.06, 0);
          sphere.rotation.y = targetYaw + (paused ? 0 : Math.sin(time * 0.045) * 0.16);
          sphere.rotation.x = targetPitch;
          orbit.position.copy(sphere.position);
          satellites.forEach((chip, i) => {
            const a = time * 0.085 + i * Math.PI * 2 / 3;
            chip.position.set(Math.cos(a) * 1.48, Math.sin(a) * 1.48, 0);
            chip.rotation.z = a;
          });
          try { activeRenderer.render(scene, camera); } catch { fail(); }
        }
        function animate(now: number) {
          if (disposed || failed || paused) return;
          const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
          previous = now;
          time += dt;
          render();
          if (!failed) frame = requestAnimationFrame(animate);
        }
        function resize() {
          if (disposed || failed) return;
          const { width, height } = host!.getBoundingClientRect();
          if (!width || !height) return;
          activeRenderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.position.z = camera.aspect < 0.9 ? 6.5 : 5.6;
          camera.updateProjectionMatrix();
          render();
        }
        observer = new ResizeObserver(resize);
        observer.observe(host);
        resize();
        if (!paused) frame = requestAnimationFrame(animate);

        const options = { signal: listeners.signal };
        reduce.addEventListener("change", (event) => {
          paused = event.matches;
          cancelAnimationFrame(frame);
          previous = 0;
          render();
          if (!paused && !failed) frame = requestAnimationFrame(animate);
        }, options);
        canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); fail(); }, options);
        canvas.addEventListener("pointerdown", (event) => {
          dragging = true; px = event.clientX; py = event.clientY;
          canvas.setPointerCapture(event.pointerId);
        }, options);
        canvas.addEventListener("pointermove", (event) => {
          if (!dragging) return;
          targetYaw = Math.max(-0.95, Math.min(0.95, targetYaw + (event.clientX - px) * 0.006));
          targetPitch = Math.max(-0.3, Math.min(0.3, targetPitch + (event.clientY - py) * 0.004));
          px = event.clientX; py = event.clientY;
          if (paused) render();
        }, options);
        const endDrag = () => { dragging = false; };
        canvas.addEventListener("pointerup", endDrag, options);
        canvas.addEventListener("pointercancel", endDrag, options);
        canvas.addEventListener("lostpointercapture", endDrag, options);
        canvas.addEventListener("keydown", (event) => {
          if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
          event.preventDefault();
          if (event.key === "ArrowLeft") targetYaw = Math.max(-0.95, targetYaw - 0.1);
          if (event.key === "ArrowRight") targetYaw = Math.min(0.95, targetYaw + 0.1);
          if (event.key === "ArrowUp") targetPitch = Math.max(-0.3, targetPitch - 0.05);
          if (event.key === "ArrowDown") targetPitch = Math.min(0.3, targetPitch + 0.05);
          if (paused) render();
        }, options);
      } catch {
        fail();
        teardown();
      }
    }).catch(() => { if (!disposed) showFallback(); });

    return () => { disposed = true; teardown?.(); };
  }, []);

  return (
    <div className="sculpture" ref={hostRef}>
      <img id="fallback" src="/kai.png" width="970" height="1064" alt="Kai, the fictional orb of truth" />
      <canvas id="orb" ref={canvasRef} tabIndex={0} role="img" aria-label="Three-dimensional photo sphere of Kai. Drag or use arrow keys to turn it." />
      <div className="shadow" aria-hidden="true" />
    </div>
  );
}
