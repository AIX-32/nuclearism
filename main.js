import * as THREE from 'three';

const canvas = document.getElementById('bg');
let pano = null;

function startPanorama() {
  if (!canvas || pano) return;
  canvas.style.opacity = '1';
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setClearColor(0x111111, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 100);
  const geometry = new THREE.SphereGeometry(40, 64, 32);
  geometry.scale(-1, 1, 1);

  const pool = ['panorama-4.png', 'panorama-6.png', 'panorama-8.png']
    .map((f) => `assets/${f}`);
  const textures = pool.map((url) => {
    const t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    return t;
  });
  const index = Math.floor(Math.random() * textures.length);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: textures[index] }));
  scene.add(mesh);

  const clock = new THREE.Clock();
  const frame = () => {
    if (!pano) return;
    pano.raf = requestAnimationFrame(frame);
    mesh.rotation.y = clock.getElapsedTime() * 0.035;
    renderer.render(scene, camera);
  };

  pano = { renderer, scene, camera, geometry, textures, mesh, index, raf: 0 };
  addEventListener('resize', () => {
    if (!pano) return;
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  });
  frame();
}

let panoFade = 0;
function stepPanorama(dir) {
  if (!pano) return;
  clearTimeout(panoFade);
  canvas.style.opacity = '0';
  panoFade = setTimeout(() => {
    if (!pano) return;
    pano.index = (pano.index + dir + pano.textures.length) % pano.textures.length;
    pano.mesh.material.map = pano.textures[pano.index];
    pano.mesh.material.needsUpdate = true;
    canvas.style.opacity = '1';
  }, 220);
}

startPanorama();

document.getElementById('panoPrev')?.addEventListener('click', () => stepPanorama(-1));
document.getElementById('panoNext')?.addEventListener('click', () => stepPanorama(1));
