import { useEffect, useRef, useState } from "react";

type Props = { variant?: "default" | "cybersecurity" | "fashion" | "visuals" };

export default function Hero3D({ variant = "default" }: Props) {
  const mount = useRef<HTMLDivElement | null>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setSupported(false); return; }
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        if (disposed || !mount.current) return;
        const container = mount.current;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
        camera.position.z = 6.2;
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        const group = new THREE.Group();
        scene.add(group);

        const gold = new THREE.MeshStandardMaterial({ color: 0xffd500, metalness: 0.75, roughness: 0.22 });
        const white = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.35 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.5, roughness: 0.45 });

        if (variant === "cybersecurity") {
          const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 1), new THREE.MeshBasicMaterial({ color: 0xffd500, wireframe: true, transparent: true, opacity: 0.55 }));
          const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.85), gold);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.012, 8, 120), white);
          ring.rotation.x = Math.PI / 3;
          group.add(shell, core, ring);
        } else if (variant === "fashion") {
          const torus = new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, 0.22, 128, 20, 2, 3), gold);
          const hoop = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.01, 8, 120), white);
          hoop.rotation.y = 0.4;
          group.add(torus, hoop);
        } else if (variant === "visuals") {
          const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.03, 16, 120), gold);
          const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.02, 16, 120), white);
          const lens = new THREE.Mesh(new THREE.SphereGeometry(0.6, 48, 32), dark);
          ring2.rotation.x = Math.PI / 2.4;
          group.add(ring1, ring2, lens);
        } else {
          const outer = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.025, 12, 128), gold);
          const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 0), white);
          const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.5), gold);
          outer.rotation.x = Math.PI / 2.8;
          group.add(outer, inner, core);
        }

        const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(4, 5, 6);
        const rim = new THREE.PointLight(0xffd500, 18, 14); rim.position.set(-3, -2, 3);
        const ambient = new THREE.AmbientLight(0xffffff, 0.45);
        scene.add(key, rim, ambient);

        const resize = () => {
          const w = container.clientWidth || 1, h = container.clientHeight || 1;
          camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
        };
        resize();
        const ro = new ResizeObserver(resize); ro.observe(container);

        let raf = 0, mx = 0, my = 0;
        const onMove = (e: PointerEvent) => {
          const r = container.getBoundingClientRect();
          mx = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
          my = ((e.clientY - r.top) / r.height - 0.5) * 0.4;
        };
        container.addEventListener("pointermove", onMove);

        const t0 = performance.now();
        const tick = () => {
          const t = (performance.now() - t0) * 0.0004;
          group.rotation.y = t + mx;
          group.rotation.x = Math.sin(t * 0.7) * 0.2 + my;
          group.position.y = Math.sin(t * 1.4) * 0.12;
          renderer.render(scene, camera);
          raf = requestAnimationFrame(tick);
        };
        tick();

        cleanup = () => {
          cancelAnimationFrame(raf); ro.disconnect(); container.removeEventListener("pointermove", onMove);
          scene.traverse(o => {
            const mesh = o as import("three").Mesh;
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m: import("three").Material) => m.dispose());
          });
          renderer.dispose();
          if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
        };
      } catch {
        setSupported(false);
      }
    })();
    return () => { disposed = true; cleanup(); };
  }, [variant]);

  return (
    <div className={`hero3d hero3d--${variant}`} aria-hidden="true">
      <div className="hero3d__canvas" ref={mount} />
      {!supported && <div className="hero3d__fallback" />}
    </div>
  );
}
