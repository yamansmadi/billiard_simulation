import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TABLE_LENGTH, TABLE_WIDTH } from '../utils/constants.js';

/**
 * SceneView — Three.js renderer, camera, lights, orbit controls.
 */
export class SceneView {
  /**
   * @param {HTMLElement} container
   */
  constructor(container) {
    this.container = container;

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x141c28);
    this.scene.fog = new THREE.Fog(0x141c28, 8, 18);

    // Head-of-table broadcast angle — good view of rack and cue ball
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
    this.camera.position.set(
      -TABLE_LENGTH * 0.42,
      1.55,
      TABLE_WIDTH * 1.05
    );

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(TABLE_LENGTH * 0.06, 0, 0);
    this.controls.maxPolarAngle = Math.PI / 2 - 0.08;
    this.controls.minPolarAngle = 0.35;
    this.controls.minDistance = 1.4;
    this.controls.maxDistance = 4.8;
    this.controls.enablePan = false;
    this.camera.lookAt(this.controls.target);

    this._addLights();

    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
    this._onResize();
  }

  _addLights() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.38));

    const key = new THREE.DirectionalLight(0xfff4e0, 1.15);
    key.position.set(1.5, 4.5, 2);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x9ec5ff, 0.28);
    fill.position.set(-2.5, 2.5, -1.5);
    this.scene.add(fill);

    const overTable = new THREE.PointLight(0xfff8ee, 0.55, 6);
    overTable.position.set(0, 2.2, 0);
    this.scene.add(overTable);
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  render() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
  }
}
