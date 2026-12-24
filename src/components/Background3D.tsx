import { useEffect, useRef, useState } from "react";

export default function Background3D() {
  const mount = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setEnabled(false); return; }
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        if (disposed || !mount.current) return;
        const container = mount.current;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
        camera.position.z = 10;
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        const scrollGroup = new THREE.Group();
        scene.add(scrollGroup);

        const goldLine = new THREE.MeshBasicMaterial({ color: 0xffd500, wireframe: true, transparent: true, opacity: 0.2 });
        const whiteLine = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.09 });
        const rings: import("three").Mesh[] = [];
        for (let i = 0; i < 28; i++) {
          const r = 3.15 + Math.sin(i * 0.4) * 0.45;
          const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 64), i % 4 === 0 ? whiteLine : goldLine);
          mesh.position.y = (i - 13.5) * 1.5;
          mesh.rotation.x = Math.PI / 2;
          mesh.rotation.z = i * 0.22;
          scrollGroup.add(mesh);
          rings.push(mesh);
        }
        for (let s = 0; s < 3; s++) {
          const pts: import("three").Vector3[] = [];
          for (let i = 0; i <= 120; i++) {
            const y = (i / 120 - 0.5) * 42;
            const a = y * 0.22 + (s * Math.PI * 2) / 3;
            pts.push(new THREE.Vector3(Math.cos(a) * 3.35, y, Math.sin(a) * 3.35));
          }
          scrollGroup.add(new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(pts),
            new THREE.LineBasicMaterial({ color: s === 0 ? 0xffd500 : 0xffffff, transparent: true, opacity: s === 0 ? 0.24 : 0.09 })
          ));
        }

        const count = 260;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const rad = 2 + Math.random() * 8;
          positions[i * 3] = Math.cos(a) * rad;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 42;
          positions[i * 3 + 2] = Math.sin(a) * rad - 2;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
          color: 0xffd500, size: 0.055, transparent: true, opacity: 0.65, sizeAttenuation: true, depthWrite: false,
        }));
        scrollGroup.add(particles);

        const cursorGroup = new THREE.Group();
        cursorGroup.position.z = 2;
        scene.add(cursorGroup);
        const gold = new THREE.MeshStandardMaterial({ color: 0xffd500, metalness: 0.7, roughness: 0.25, transparent: true, opacity: 0.85 });
        const white = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.4, transparent: true, opacity: 0.65 });
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), gold);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.008, 8, 80), white);
        const halo2 = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.006, 8, 80), gold);
        halo2.rotation.x = Math.PI / 3;
        cursorGroup.add(core, halo, halo2);
        const shards: import("three").Mesh[] = [];
        for (let i = 0; i < 6; i++) {
          const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.08 + (i % 3) * 0.035), i % 2 ? gold : white);
          m.userData = { angle: (i / 6) * Math.PI * 2, radius: 0.88 + (i % 2) * 0.32, speed: 0.45 + i * 0.09 };
          cursorGroup.add(m);
          shards.push(m);
        }
        scene.add(new THREE.AmbientLight(0xffffff, 0.7));
        const light = new THREE.PointLight(0xffd500, 12, 12);
        light.position.set(2, 2, 5);
        scene.add(light);

        const resize = () => {
          const w = window.innerWidth, h = window.innerHeight;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };
        resize();
        window.addEventListener("resize", resize);

        const progress = () => {
          const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          return window.scrollY / max;
        };
        let scrollTarget = progress(), scrollSmooth = scrollTarget, velocity = 0;
        const onScroll = () => { scrollTarget = progress(); };
        window.addEventListener("scroll", onScroll, { passive: true });

        const fine = window.matchMedia("(pointer: fine)").matches;
        let px = 0, py = 0, cx = 0, cy = 0;
        const onMove = (e: PointerEvent) => {
          px = (e.clientX / window.innerWidth - 0.5) * 2;
          py = -(e.clientY / window.innerHeight - 0.5) * 2;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        let raf = 0, running = true;
        const t0 = performance.now();
        const tick = () => {
          if (!running) return;
          const t = (performance.now() - t0) * 0.001;
          const prev = scrollSmooth;
          scrollSmooth += (scrollTarget - scrollSmooth) * 0.08;
          velocity = velocity * 0.9 + (scrollSmooth - prev) * 1.6;
          scrollGroup.position.y = scrollSmooth * 20 - 2;
          scrollGroup.rotation.z = scrollSmooth * 1.4 + t * 0.02;
          scrollGroup.rotation.y = scrollSmooth * 0.6 + Math.sin(t * 0.15) * 0.08 + velocity * 0.4;
          particles.rotation.y = -scrollSmooth * 1.2;
          rings.forEach((r, i) => { r.rotation.z += 0.0006 * (i % 2 ? 1 : -1) + velocity * 0.002; });

          const tx = fine ? px * 4.2 : Math.sin(t * 0.35) * 2.5;
          const ty = fine ? py * 2.6 : Math.cos(t * 0.28) * 1.4;
          const ox = cx, oy = cy;
          cx += (tx - cx) * 0.07;
          cy += (ty - cy) * 0.07;
          const vx = cx - ox, vy = cy - oy;
          cursorGroup.position.set(cx, cy, 2);
          cursorGroup.rotation.y = t * 0.5 + vx * 1.5;
          cursorGroup.rotation.x = -t * 0.3 - vy * 1.5;
          core.rotation.y = t * 0.9;
          core.rotation.x = t * 0.6;
          halo.rotation.z = t * 0.4;
          halo2.rotation.y = t * -0.5;
          shards.forEach(m => {
            const d = m.userData as { angle: number; radius: number; speed: number };
            const a = d.angle + t * d.speed;
            m.position.set(Math.cos(a) * d.radius, Math.sin(a) * d.radius * 0.7, Math.sin(a * 1.5) * 0.4);
            m.rotation.x += 0.01;
            m.rotation.y += 0.012;
          });

          renderer.render(scene, camera);
          raf = requestAnimationFrame(tick);
        };
        tick();
        const onVisibility = () => {
          if (document.hidden) { running = false; cancelAnimationFrame(raf); }
          else { running = true; tick(); }
        };
        document.addEventListener("visibilitychange", onVisibility);

        cleanup = () => {
          running = false;
          cancelAnimationFrame(raf);
          window.removeEventListener("resize", resize);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("pointermove", onMove);
          document.removeEventListener("visibilitychange", onVisibility);
          scene.traverse(o => {
            const mesh = o as import("three").Mesh;
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(m => m.dispose());
          });
          renderer.dispose();
          if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
        };
      } catch {
        setEnabled(false);
      }
    })();
    return () => { disposed = true; cleanup(); };
  }, []);

  return <div className={`bg3d ${enabled ? "" : "bg3d--off"}`} aria-hidden="true"><div className="bg3d__canvas" ref={mount} /></div>;
}
