import { Injectable, NgZone, OnDestroy } from '@angular/core';
import * as THREE from 'three';
import { isSmallViewport, isTouchDevice, prefersReducedMotion } from '../utils/dom';
import { OrbitData, addLights, addLogo, addOrbiters, addRings, createParticles } from '../three/scene-objects';

@Injectable({ providedIn: 'root' })
export class ThreeSceneService implements OnDestroy {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private coreGroup!: THREE.Group;
  private ringMesh!: THREE.Mesh;
  private particleSystem!: THREE.Points;
  private logoMat!: THREE.MeshPhysicalMaterial;
  private logoGlowMat!: THREE.MeshBasicMaterial;
  private logoEmissiveBase = 0.22;
  private orbiters: THREE.Mesh[] = [];
  private clock = new THREE.Clock();
  private animId = 0;
  private heroActive = true;
  private heroMouseX = 0;
  private heroMouseY = 0;
  private heroTargetX = 0;
  private heroTargetY = 0;
  private io?: IntersectionObserver;
  private resizeHandler?: () => void;
  private mouseHandler?: (e: MouseEvent) => void;
  private prefersReducedMotion = false;
  private isMobile = false;
  private initialized = false;

  constructor(private ngZone: NgZone) {}

  init(canvas: HTMLCanvasElement): void {
    if (this.initialized) return;
    this.prefersReducedMotion = prefersReducedMotion();
    this.isMobile = isSmallViewport();

    let width = 0;
    let height = 0;
    const measure = () => {
      const wrap = canvas.parentElement;
      if (wrap) {
        width = wrap.clientWidth;
        height = wrap.clientHeight;
      }
    };
    measure();
    if (width === 0 || height === 0) return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 7);

    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      canvas.style.display = 'none';
      return;
    }
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1.5 : 2));

    addLights(this.scene);
    this.coreGroup = new THREE.Group();
    this.scene.add(this.coreGroup);
    const { logoMat, glowMat } = addLogo(this.coreGroup);
    this.logoMat = logoMat;
    this.logoGlowMat = glowMat;
    this.ringMesh = addRings(this.coreGroup);
    this.orbiters = addOrbiters(this.coreGroup, this.isMobile);
    this.particleSystem = createParticles(this.isMobile);
    this.scene.add(this.particleSystem);

    this.coreGroup.scale.set(0.001, 0.001, 0.001);

    this.resizeHandler = () => {
      measure();
      if (width === 0 || height === 0) return;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    };
    window.addEventListener('resize', this.resizeHandler);

    this.io = new IntersectionObserver(
      (entries) => {
        this.heroActive = entries[0].isIntersecting;
      },
      { threshold: 0 }
    );
    const heroEl = document.getElementById('hero');
    if (heroEl) this.io.observe(heroEl);

    if (!isTouchDevice()) {
      this.mouseHandler = (e: MouseEvent) => {
        this.heroMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        this.heroMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener('mousemove', this.mouseHandler);
    }

    this.initialized = true;
    this.ngZone.runOutsideAngular(() => this.animate());
  }

  private animate = (): void => {
    if (!this.initialized) return;
    this.animId = requestAnimationFrame(this.animate);
    if (!this.heroActive) return;

    const t = this.clock.getElapsedTime();

    if (!this.prefersReducedMotion) {
      this.coreGroup.rotation.y = t * 0.12;
      this.ringMesh.rotation.z = t * 0.08;
      this.orbiters.forEach((o) => {
        const ud = o.userData as OrbitData;
        ud.angle += ud.speed * 0.01;
        o.position.x = Math.cos(ud.angle) * ud.radius;
        o.position.z = Math.sin(ud.angle) * ud.radius;
        o.position.y = Math.sin(t * 0.6 + ud.yOff) * 0.3;
        o.rotation.x += 0.01;
        o.rotation.y += 0.01;
      });
      this.particleSystem.rotation.y = t * 0.015;
      this.logoMat.emissiveIntensity = this.logoEmissiveBase + Math.sin(t * 1.6) * 0.1;
      this.logoGlowMat.opacity = 0.05 + (Math.sin(t * 1.6) * 0.5 + 0.5) * 0.05;

      this.heroTargetX += (this.heroMouseX - this.heroTargetX) * 0.05;
      this.heroTargetY += (this.heroMouseY - this.heroTargetY) * 0.05;
      this.coreGroup.rotation.x = this.heroTargetY * 0.3;
      this.coreGroup.rotation.y += this.heroTargetX * 0.15 * 0.01;
    }

    this.renderer.render(this.scene, this.camera);
  };

  getCoreGroup(): THREE.Group | null {
    return this.coreGroup || null;
  }

  getParticleSystem(): THREE.Points | null {
    return this.particleSystem || null;
  }

  /** Adapt scene materials to the active theme (dark = default look). */
  applyTheme(isDark: boolean): void {
    if (!this.initialized) return;
    if (this.particleSystem) {
      const mat = this.particleSystem.material as THREE.PointsMaterial;
      mat.color.setHex(isDark ? 0x55dbe5 : 0x0a8fa1);
      mat.opacity = isDark ? 0.5 : 0.45;
      mat.needsUpdate = true;
    }
    if (this.logoMat) {
      this.logoMat.color.setHex(isDark ? 0x050607 : 0xdde3e6);
      this.logoMat.emissive.setHex(0x55dbe5);
      this.logoEmissiveBase = isDark ? 0.22 : 0.32;
      this.logoMat.needsUpdate = true;
    }
    if (this.ringMesh) {
      const ringMat = this.ringMesh.material as THREE.MeshPhysicalMaterial;
      ringMat.color.setHex(isDark ? 0xc5cbd0 : 0x5a626a);
      ringMat.needsUpdate = true;
    }
  }

  onHeroScroll(progress: number): void {
    if (!this.camera || !this.coreGroup) return;
    this.camera.position.z = 7 + progress * 2.4;
    this.coreGroup.position.y = -progress * 0.6;
    this.coreGroup.scale.setScalar(1 + progress * 0.15);
  }

  ngOnDestroy(): void {
    this.destroy();
  }

  destroy(): void {
    cancelAnimationFrame(this.animId);
    if (this.resizeHandler) window.removeEventListener('resize', this.resizeHandler);
    if (this.mouseHandler) window.removeEventListener('mousemove', this.mouseHandler);
    this.io?.disconnect();
    if (this.renderer) this.renderer.dispose();
    this.scene?.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      if ((obj as THREE.Mesh).material) {
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else (mat as THREE.Material).dispose();
      }
    });
    this.orbiters = [];
    this.initialized = false;
  }
}
