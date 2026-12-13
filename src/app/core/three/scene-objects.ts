import * as THREE from 'three';

const LOGO_POLYGONS: [number, number][][] = [
  [[9.47, 10.26], [12.93, 10.26], [16.74, 3.06], [15.11, 0], [9.47, 10.26]],
  [[13.39, 2.92], [18.76, 13.93], [21, 10.26], [15.22, 0], [13.39, 2.92]],
  [[1.72, 12.12], [14.63, 12.12], [20.89, 23.26], [24.08, 23.26], [20, 15.99], [24.08, 8.31], [27.95, 8.31], [23.74, 15.79], [29.65, 26.73], [18.85, 26.73], [12.46, 15.34], [3.96, 15.34], [1.72, 12.12]],
  [[5.37, 17.25], [9.11, 17.25], [5.84, 23.11], [9.11, 23.11], [12.17, 18.15], [14.09, 21.82], [11.42, 26.45], [0, 26.45], [5.37, 17.25]]
];
const LOGO_VB_W = 29.65;
const LOGO_VB_H = 26.73;
const LOGO_SCALE = 0.11;

export interface OrbitData {
  angle: number;
  radius: number;
  speed: number;
  yOff: number;
}

export function addLights(scene: THREE.Scene): void {
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(4, 5, 6);
    scene.add(dirLight);
    const cyanLight = new THREE.PointLight(0x55dbe5, 1.4, 12);
    cyanLight.position.set(-3, -2, 3);
    scene.add(cyanLight);
    const fillLight = new THREE.PointLight(0xffffff, 0.4, 10);
    fillLight.position.set(2, -3, 2);
    scene.add(fillLight);
}

export function addLogo(core: THREE.Group) {
    const logoMat = new THREE.MeshPhysicalMaterial({
      color: 0x050607,
      metalness: 0.85,
      roughness: 0.22,
      clearcoat: 0.5,
      clearcoatRoughness: 0.3,
      emissive: 0x55dbe5,
      emissiveIntensity: 0.22
    });
    const logoEdgeMat = new THREE.LineBasicMaterial({ color: 0x55dbe5, transparent: true, opacity: 0.9 });
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x55dbe5,
      transparent: true,
      opacity: 0.06,
      side: THREE.BackSide
    });

    const logoExtrude = {
      depth: 2.4,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.14,
      bevelSegments: 3,
      curveSegments: 6
    };
    const logoGroup = new THREE.Group();

    LOGO_POLYGONS.forEach((pts) => {
      const shape = new THREE.Shape();
      pts.forEach((p, i) => {
        const x = p[0] - LOGO_VB_W / 2;
        const y = -(p[1] - LOGO_VB_H / 2);
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      });
      const geo = new THREE.ExtrudeGeometry(shape, logoExtrude);
      geo.translate(0, 0, -logoExtrude.depth / 2);
      geo.scale(LOGO_SCALE, LOGO_SCALE, LOGO_SCALE);

      logoGroup.add(new THREE.Mesh(geo, logoMat));
      logoGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), logoEdgeMat));

      const glowGeo = geo.clone();
      glowGeo.scale(1.09, 1.09, 1.6);
      logoGroup.add(new THREE.Mesh(glowGeo, glowMat));
    });

    core.add(logoGroup);

    const logoRim = new THREE.PointLight(0x55dbe5, 2.2, 12);
    logoRim.position.set(1.2, 0.6, 2.2);
    core.add(logoRim);
    const logoBack = new THREE.PointLight(0x55dbe5, 1.4, 10);
    logoBack.position.set(-1, -0.8, -2);
    core.add(logoBack);
  return { logoMat, glowMat };
}

export function addRings(core: THREE.Group): THREE.Mesh {
    const ringGeo = new THREE.TorusGeometry(1.85, 0.018, 16, 120);
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0xc5cbd0,
      metalness: 1,
      roughness: 0.2,
      transparent: true,
      opacity: 0.55
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.4;
    core.add(ringMesh);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.008, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0x55dbe5, transparent: true, opacity: 0.3 })
    );
    ring2.rotation.x = Math.PI / 1.7;
    ring2.rotation.y = 0.4;
    core.add(ring2);
  return ringMesh;
}

export function addOrbiters(core: THREE.Group, isMobile: boolean): THREE.Mesh[] {
  const orbiters: THREE.Mesh[] = [];
    const smallGeo = new THREE.OctahedronGeometry(0.09, 0);
    const smallMat = new THREE.MeshPhysicalMaterial({ color: 0x8f969c, metalness: 0.8, roughness: 0.3 });
    const orbitCount = isMobile ? 4 : 7;
    for (let i = 0; i < orbitCount; i++) {
      const m = new THREE.Mesh(smallGeo, smallMat);
      const angle = (i / orbitCount) * Math.PI * 2;
      const radius = 2.0 + Math.random() * 0.3;
      m.userData = <OrbitData>{
        angle,
        radius,
        speed: 0.15 + Math.random() * 0.15,
        yOff: Math.random() * Math.PI * 2
      };
      core.add(m);
      orbiters.push(m);
    }
  return orbiters;
}

export function createParticles(isMobile: boolean): THREE.Points {
    const particleCount = isMobile ? 150 : 450;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 3 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x55dbe5,
      size: 0.02,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true
    });
    const particles = new THREE.Points(particleGeo, particleMat);
  return particles;
}
