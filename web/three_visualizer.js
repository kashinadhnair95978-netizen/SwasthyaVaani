/**
 * SwasthyaVaani - Interactive 3D Medical Hardware Terminal Visualizer
 * Powered by Three.js WebGL Engine
 */

"use strict";

const BASE_ROTATION_X = 0.06;
const BASE_ROTATION_Y = -0.14;

class MedicalDevice3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    if (typeof THREE === "undefined") {
      this.renderFallback();
      return;
    }

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.stage = null;
    this.deviceGroup = null;
    this.examTarget = null;
    this.probeArm = null;
    this.probeHead = null;
    this.scanLight = null;
    this.responseRing = null;
    this.scanArc = null;
    this.emitter = null;
    this.beamLine = null;
    this.beamCone = null;
    this.beamGeo = null;
    this.waveGeo = null;
    this.grid = null;
    this.hudBars = [];
    this.responseRingTwo = null;
    this.scanSweep = null;
    this.probeCable = null;
    this.statusLeds = [];
    this.beamBeads = [];
    this.beamBeadGeo = null;
    this.particles = null;

    this.resources = [];
    this.bound = {};
    this.observer = null;
    this.frameId = null;
    this.running = false;
    this.inView = true;
    this.animateBound = () => this.animate();

    this.motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    this.reduceMotion = this.motionQuery ? this.motionQuery.matches : false;

    this.pointerX = 0;
    this.pointerY = 0;
    this.targetRotationX = BASE_ROTATION_X;
    this.targetRotationY = BASE_ROTATION_Y;

    this.startTime = performance.now();
    this.lastFrame = this.startTime;
    this.scanBoost = 0;
    this.scanBoostTarget = 0;

    this.upVec = new THREE.Vector3(0, 1, 0);
    this.tipLocal = new THREE.Vector3(0, 0, 0.16);
    this.tipVec = new THREE.Vector3();
    this.targetVec = new THREE.Vector3();
    this.dirVec = new THREE.Vector3();

    this.init();
  }

  renderFallback() {
    this.container.innerHTML = `
      <div class="three-fallback">
        <strong>Clinical terminal preview</strong>
        <span>Interactive 3D requires WebGL. The full diagnostic sandbox remains available below.</span>
      </div>`;
    this.container.__medicalDevice3D = null;
  }

  init() {
    const width = this.container.clientWidth || 600;
    const height = this.container.clientHeight || 380;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x000000, 5.5, 13);

    this.camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 100);
    this.camera.position.set(0, 0.68, 6.3);
    this.camera.lookAt(0, 0, 0);

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch (error) {
      this.renderFallback();
      return;
    }

    const pixelLimit = width < 700 ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelLimit));
    this.renderer.setSize(width, height);
    this.renderer.setClearColor(0x000000, 0);
    if (THREE.sRGBEncoding) this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.domElement.setAttribute("aria-hidden", "true");

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);
    this.container.__medicalDevice3D = this;

    this.addLighting();
    this.buildStage();
    this.buildParticles();
    this.buildDevice();
    this.buildBeam();
    this.bindListeners();
    this.observeVisibility();
  }

  track(...items) {
    items.forEach((item) => {
      if (item && typeof item.dispose === "function" && !this.resources.includes(item)) {
        this.resources.push(item);
      }
    });
  }

  addLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.95);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x111111, 0.68);

    const key = new THREE.PointLight(0xffffff, 2.55, 16);
    key.position.set(-2.5, 3.3, 4.1);

    const fill = new THREE.PointLight(0x86868b, 1.35, 14);
    fill.position.set(3.1, -0.55, 2.5);

    const rim = new THREE.DirectionalLight(0xffffff, 1.25);
    rim.position.set(0.5, 2.4, -3.2);

    this.scene.add(ambient, hemi, key, fill, rim);
  }

  buildStage() {
    this.stage = new THREE.Group();
    this.scene.add(this.stage);

    this.grid = new THREE.GridHelper(12, 24, 0x48484a, 0x1c1c1e);
    const grid = this.grid;
    grid.position.y = -1.32;
    grid.material.transparent = true;
    grid.material.opacity = 0.2;
    grid.material.depthWrite = false;
    this.stage.add(grid);
    this.track(grid.geometry, grid.material);

    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const shade = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    shade.addColorStop(0, "rgba(0, 0, 0, 0.78)");
    shade.addColorStop(0.55, "rgba(0, 0, 0, 0.32)");
    shade.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTexture = new THREE.CanvasTexture(canvas);
    const shadowGeo = new THREE.PlaneGeometry(4.4, 2.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -1.3, 0.25);
    this.stage.add(shadow);
    this.track(shadowGeo, shadowMat, shadowTexture);
  }

  roundedRectShape(width, height, radius) {
    const x = -width / 2;
    const y = -height / 2;
    const shape = new THREE.Shape();
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
  }

  createCircleLine(radius, color, opacity) {
    const points = [];
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false
    });
    this.track(geometry, material);
    return new THREE.LineLoop(geometry, material);
  }

  buildDevice() {
    this.deviceGroup = new THREE.Group();
    this.deviceGroup.rotation.set(BASE_ROTATION_X, BASE_ROTATION_Y, 0);
    this.deviceGroup.position.y = 0.05;
    this.stage.add(this.deviceGroup);

    const chassisShape = this.roundedRectShape(3.2, 2.2, 0.24);
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 10
    });
    chassisGeo.translate(0, 0, -0.11);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      metalness: 0.82,
      roughness: 0.3
    });
    const chassis = new THREE.Mesh(chassisGeo, chassisMat);
    this.deviceGroup.add(chassis);
    this.track(chassisGeo, chassisMat);

    const bezelGeo = new THREE.PlaneGeometry(2.96, 1.94);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x1c1c1e,
      metalness: 0.7,
      roughness: 0.38
    });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.z = 0.14;
    this.deviceGroup.add(bezel);
    this.track(bezelGeo, bezelMat);

    const screenGeo = new THREE.PlaneGeometry(2.86, 1.84);
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x000000,
      metalness: 0.65,
      roughness: 0.18,
      emissive: 0xffffff,
      emissiveIntensity: 0.025
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.z = 0.155;
    this.deviceGroup.add(screen);
    this.track(screenGeo, screenMat);

    const buttonMat = new THREE.MeshStandardMaterial({
      color: 0x48484a,
      metalness: 0.9,
      roughness: 0.22
    });
    [0.42, -0.18].forEach((y) => {
      const geo = new THREE.BoxGeometry(0.035, 0.34, 0.1);
      const button = new THREE.Mesh(geo, buttonMat);
      button.position.set(1.63, y, 0);
      this.deviceGroup.add(button);
      this.track(geo);
    });
    this.track(buttonMat);

    this.buildExamSurface();
    this.buildWaveform();
    this.buildHud();
    this.buildStatusLeds();
    this.buildProbe();
  }

  buildExamSurface() {
    this.examTarget = new THREE.Group();
    this.examTarget.position.set(-0.52, 0.3, 0.17);
    this.deviceGroup.add(this.examTarget);

    const discGeo = new THREE.CircleGeometry(0.34, 48);
    const discMat = new THREE.MeshBasicMaterial({
      color: 0x111111,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    this.examTarget.add(disc);
    this.track(discGeo, discMat);

    [0.12, 0.22, 0.31].forEach((radius, index) => {
      const ring = this.createCircleLine(radius, 0x86868b, 0.2 + index * 0.07);
      ring.position.z = 0.006 + index * 0.002;
      this.examTarget.add(ring);
    });

    const centerGeo = new THREE.CircleGeometry(0.045, 24);
    const centerMat = new THREE.MeshBasicMaterial({
      color: 0xf5f5f7,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const center = new THREE.Mesh(centerGeo, centerMat);
    center.position.z = 0.012;
    this.examTarget.add(center);
    this.track(centerGeo, centerMat);

    const responseGeo = new THREE.RingGeometry(0.295, 0.31, 48);
    const responseMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.responseRing = new THREE.Mesh(responseGeo, responseMat);
    this.responseRing.position.z = 0.016;
    this.examTarget.add(this.responseRing);
    this.track(responseGeo, responseMat);

    const responseTwoGeo = new THREE.RingGeometry(0.19, 0.205, 48);
    const responseTwoMat = new THREE.MeshBasicMaterial({
      color: 0xf5f5f7,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.responseRingTwo = new THREE.Mesh(responseTwoGeo, responseTwoMat);
    this.responseRingTwo.position.z = 0.017;
    this.examTarget.add(this.responseRingTwo);
    this.track(responseTwoGeo, responseTwoMat);

    const sweepGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.33, 0, 0)
    ]);
    const sweepMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    this.scanSweep = new THREE.Line(sweepGeo, sweepMat);
    this.scanSweep.position.z = 0.024;
    this.examTarget.add(this.scanSweep);
    this.track(sweepGeo, sweepMat);

    const arcGeo = new THREE.RingGeometry(0.36, 0.375, 48, 1, 0, Math.PI * 0.5);
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xf5f5f7,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.scanArc = new THREE.Mesh(arcGeo, arcMat);
    this.scanArc.position.z = 0.02;
    this.examTarget.add(this.scanArc);
    this.track(arcGeo, arcMat);
  }

  buildWaveform() {
    this.waveGroup = new THREE.Group();
    this.waveGroup.position.set(0, -0.48, 0.17);
    this.deviceGroup.add(this.waveGroup);

    this.waveCount = 72;
    this.wavePositions = new Float32Array(this.waveCount * 3);
    this.waveBaseX = new Float32Array(this.waveCount);

    for (let i = 0; i < this.waveCount; i++) {
      const x = -1.25 + (2.5 * i) / (this.waveCount - 1);
      this.waveBaseX[i] = x;
      this.wavePositions[i * 3] = x;
      this.wavePositions[i * 3 + 1] = 0;
      this.wavePositions[i * 3 + 2] = 0;
    }

    this.waveGeo = new THREE.BufferGeometry();
    this.waveGeo.setAttribute("position", new THREE.BufferAttribute(this.wavePositions, 3));
    const waveMat = new THREE.LineBasicMaterial({
      color: 0xf5f5f7,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });
    const waveLine = new THREE.Line(this.waveGeo, waveMat);
    this.waveGroup.add(waveLine);
    this.track(this.waveGeo, waveMat);

    const baseGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.3, -0.02, 0),
      new THREE.Vector3(1.3, -0.02, 0)
    ]);
    const baseMat = new THREE.LineBasicMaterial({
      color: 0x48484a,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    const baseline = new THREE.Line(baseGeo, baseMat);
    this.waveGroup.add(baseline);
    this.track(baseGeo, baseMat);
  }

  buildHud() {
    this.hudGroup = new THREE.Group();
    this.hudGroup.position.set(0.62, 0.28, 0.17);
    this.deviceGroup.add(this.hudGroup);

    const frameGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.47, -0.4, 0),
      new THREE.Vector3(0.47, -0.4, 0),
      new THREE.Vector3(0.47, 0.4, 0),
      new THREE.Vector3(-0.47, 0.4, 0)
    ]);
    const frameMat = new THREE.LineBasicMaterial({
      color: 0x86868b,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    const frame = new THREE.LineLoop(frameGeo, frameMat);
    this.hudGroup.add(frame);
    this.track(frameGeo, frameMat);

    const barGeo = new THREE.PlaneGeometry(0.035, 1);
    this.track(barGeo);
    this.hudBars = [];
    for (let i = 0; i < 6; i++) {
      const barMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf5f5f7 : 0x86868b,
        transparent: true,
        opacity: 0.48,
        depthWrite: false
      });
      const bar = new THREE.Mesh(barGeo, barMat);
      const height = 0.16 + i * 0.04;
      bar.position.set(-0.35 + i * 0.14, -0.4 + height / 2, 0.004);
      bar.scale.y = height;
      this.hudGroup.add(bar);
      this.hudBars.push(bar);
      this.track(barMat);
    }

    const traceGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.4, 0, 0),
      new THREE.Vector3(-0.24, 0.08, 0),
      new THREE.Vector3(-0.08, -0.06, 0),
      new THREE.Vector3(0.08, 0.11, 0),
      new THREE.Vector3(0.24, -0.04, 0),
      new THREE.Vector3(0.4, 0.03, 0)
    ]);
    const traceMat = new THREE.LineBasicMaterial({
      color: 0xf5f5f7,
      transparent: true,
      opacity: 0.3,
      depthWrite: false
    });
    const trace = new THREE.Line(traceGeo, traceMat);
    trace.position.y = 0.22;
    this.hudGroup.add(trace);
    this.track(traceGeo, traceMat);
  }

  buildStatusLeds() {
    const ledGeo = new THREE.CircleGeometry(0.026, 16);
    this.track(ledGeo);
    this.statusLeds = [];
    [0.62, 0.46, 0.3].forEach((y) => {
      const ledMat = new THREE.MeshBasicMaterial({
        color: 0xf5f5f7,
        transparent: true,
        opacity: 0.25,
        depthWrite: false
      });
      const led = new THREE.Mesh(ledGeo, ledMat);
      led.position.set(1.24, y, 0.17);
      this.deviceGroup.add(led);
      this.statusLeds.push(led);
      this.track(ledMat);
    });
  }

  buildProbe() {
    this.probeRoot = new THREE.Group();
    this.probeRoot.position.set(1.22, 0.72, 0.32);
    this.deviceGroup.add(this.probeRoot);

    const hingeGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.14, 24);
    const hingeMat = new THREE.MeshStandardMaterial({
      color: 0x48484a,
      metalness: 0.9,
      roughness: 0.2
    });
    const hinge = new THREE.Mesh(hingeGeo, hingeMat);
    hinge.rotation.x = Math.PI / 2;
    this.probeRoot.add(hinge);
    this.track(hingeGeo, hingeMat);

    const hingeDotGeo = new THREE.CircleGeometry(0.055, 24);
    const hingeDotMat = new THREE.MeshBasicMaterial({
      color: 0xf5f5f7,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });
    const hingeDot = new THREE.Mesh(hingeDotGeo, hingeDotMat);
    hingeDot.position.z = 0.08;
    this.probeRoot.add(hingeDot);
    this.track(hingeDotGeo, hingeDotMat);

    this.probeArm = new THREE.Group();
    this.probeArm.rotation.z = -0.42;
    this.probeRoot.add(this.probeArm);

    const armGeo = new THREE.BoxGeometry(0.92, 0.055, 0.055);
    const arm = new THREE.Mesh(armGeo, hingeMat);
    arm.position.x = -0.46;
    this.probeArm.add(arm);
    this.track(armGeo);

    const cableGeo = new THREE.BufferGeometry();
    cableGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(14 * 3), 3));
    const cableMat = new THREE.LineBasicMaterial({
      color: 0x48484a,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    this.probeCable = new THREE.Line(cableGeo, cableMat);
    this.probeArm.add(this.probeCable);
    this.track(cableGeo, cableMat);

    this.probeHead = new THREE.Group();
    this.probeHead.position.x = -0.92;
    this.probeArm.add(this.probeHead);

    const headGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.24, 32);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0x2c2c2e,
      metalness: 0.9,
      roughness: 0.2
    });
    const head = new THREE.Mesh(headGeo, headMat);
    head.rotation.x = Math.PI / 2;
    this.probeHead.add(head);
    this.track(headGeo, headMat);

    const lensGeo = new THREE.TorusGeometry(0.135, 0.022, 10, 32);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xf5f5f7,
      metalness: 0.65,
      roughness: 0.22
    });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.z = 0.13;
    this.probeHead.add(lens);
    this.track(lensGeo, lensMat);

    const glassGeo = new THREE.CircleGeometry(0.108, 32);
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.z = 0.135;
    this.probeHead.add(glass);
    this.track(glassGeo, glassMat);

    const emitterGeo = new THREE.CircleGeometry(0.035, 24);
    const emitterMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    this.emitter = new THREE.Mesh(emitterGeo, emitterMat);
    this.emitter.position.z = 0.142;
    this.probeHead.add(this.emitter);
    this.track(emitterGeo, emitterMat);

    this.scanLight = new THREE.PointLight(0xffffff, 0.45, 2.6);
    this.scanLight.position.set(0, 0, 0.2);
    this.probeHead.add(this.scanLight);
  }

  buildBeam() {
    this.beamGeo = new THREE.BufferGeometry();
    this.beamGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
    const beamMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    this.beamLine = new THREE.Line(this.beamGeo, beamMat);
    this.stage.add(this.beamLine);
    this.track(this.beamGeo, beamMat);

    const coneGeo = new THREE.ConeGeometry(0.12, 1, 20, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.07,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.beamCone = new THREE.Mesh(coneGeo, coneMat);
    this.stage.add(this.beamCone);
    this.track(coneGeo, coneMat);

    this.beamBeadGeo = new THREE.SphereGeometry(0.018, 8, 8);
    this.track(this.beamBeadGeo);
    this.beamBeads = [];
    for (let i = 0; i < 3; i++) {
      const beadMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      });
      const bead = new THREE.Mesh(this.beamBeadGeo, beadMat);
      this.stage.add(bead);
      this.beamBeads.push(bead);
      this.track(beadMat);
    }
  }

  buildParticles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const seedA = Math.sin((i + 1) * 12.9898) * 43758.5453;
      const seedB = Math.sin((i + 1) * 78.233) * 12345.6789;
      const seedC = Math.sin((i + 1) * 39.425) * 9876.5432;
      positions[i * 3] = ((seedA - Math.floor(seedA)) - 0.5) * 8.2;
      positions[i * 3 + 1] = ((seedB - Math.floor(seedB)) - 0.5) * 4.6;
      positions[i * 3 + 2] = ((seedC - Math.floor(seedC)) - 0.5) * 3.4 - 0.6;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xf5f5f7,
      size: 0.035,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    });
    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
    this.track(geometry, material);
  }

  bindListeners() {
    this.bound.mousemove = (event) => this.onPointerMove(event.clientX, event.clientY);
    this.bound.mouseleave = () => this.onPointerLeave();
    this.bound.touchmove = (event) => {
      if (event.touches && event.touches.length) {
        this.onPointerMove(event.touches[0].clientX, event.touches[0].clientY);
      }
    };
    this.bound.touchend = () => this.onPointerLeave();
    this.bound.touchcancel = () => this.onPointerLeave();
    this.bound.resize = () => this.onResize();
    this.bound.visibility = () => this.updateRunning();
    this.bound.beforeUnload = () => this.destroy();
    this.bound.motionChange = (event) => this.onMotionPreferenceChange(event.matches);
    this.bound.scenarioChange = () => this.pulseScan();
    this.bound.scanClick = () => this.pulseScan();

    this.container.addEventListener("mousemove", this.bound.mousemove, { passive: true });
    this.container.addEventListener("mouseleave", this.bound.mouseleave);
    this.container.addEventListener("touchmove", this.bound.touchmove, { passive: true });
    this.container.addEventListener("touchend", this.bound.touchend, { passive: true });
    this.container.addEventListener("touchcancel", this.bound.touchcancel, { passive: true });
    window.addEventListener("resize", this.bound.resize, { passive: true });
    document.addEventListener("visibilitychange", this.bound.visibility);
    window.addEventListener("beforeunload", this.bound.beforeUnload);

    const scenarioSelector = document.getElementById("scenarioSelector");
    if (scenarioSelector) {
      scenarioSelector.addEventListener("change", this.bound.scenarioChange);
    }
    const scanButton = document.getElementById("scanBiomarkerBtn");
    if (scanButton) {
      scanButton.addEventListener("click", this.bound.scanClick);
    }

    if (this.motionQuery) {
      if (this.motionQuery.addEventListener) {
        this.motionQuery.addEventListener("change", this.bound.motionChange);
      } else if (this.motionQuery.addListener) {
        this.motionQuery.addListener(this.bound.motionChange);
      }
    }
  }

  observeVisibility() {
    if ("IntersectionObserver" in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          this.inView = entries[0].isIntersecting;
          this.updateRunning();
        },
        { threshold: 0.01 }
      );
      this.observer.observe(this.container);
    }
    this.updateRunning();
  }

  updateRunning() {
    const shouldRun = this.inView && !document.hidden && !!this.renderer;
    if (shouldRun) this.start();
    else this.stop();
  }

  start() {
    if (this.running || !this.renderer) return;
    this.running = true;
    this.lastFrame = performance.now();
    this.frameId = requestAnimationFrame(this.animateBound);
  }

  stop() {
    this.running = false;
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  pulseScan() {
    if (this.reduceMotion || !this.renderer) return;
    this.scanBoostTarget = 1;
  }

  updateScanBoost(delta) {
    const decay = Math.pow(0.08, delta);
    this.scanBoostTarget *= decay;
    const ease = 1 - Math.pow(0.004, delta);
    this.scanBoost += (this.scanBoostTarget - this.scanBoost) * ease;
  }

  updateTargets() {
    const amplitude = this.reduceMotion ? 0 : 1;
    this.targetRotationX = BASE_ROTATION_X + this.pointerY * 0.1 * amplitude;
    this.targetRotationY = BASE_ROTATION_Y + this.pointerX * 0.24 * amplitude;
  }

  onPointerMove(clientX, clientY) {
    const rect = this.container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.pointerX = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
    this.pointerY = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
    this.updateTargets();
  }

  onPointerLeave() {
    this.pointerX = 0;
    this.pointerY = 0;
    this.updateTargets();
  }

  onResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 2));
    this.renderer.setSize(width, height);
  }

  onMotionPreferenceChange(matches) {
    this.reduceMotion = matches;
    if (matches) {
      this.pointerX = 0;
      this.pointerY = 0;
      this.scanBoost = 0;
      this.scanBoostTarget = 0;
      this.updateTargets();
    }
  }

  updateWaveform(time) {
    const positions = this.wavePositions;
    if (this.reduceMotion) {
      for (let i = 0; i < this.waveCount; i++) positions[i * 3 + 1] = 0;
    } else {
      const pulseCenter = ((time * 0.34) % 2.8) - 1.4;
      for (let i = 0; i < this.waveCount; i++) {
        const x = this.waveBaseX[i];
        const phase = x * 3.4 - time * 1.55;
        let y = Math.sin(phase) * 0.1 + Math.sin(phase * 0.47 + 1.2) * 0.045;

        const peak = (x - pulseCenter) / 0.16;
        y += Math.exp(-peak * peak) * 0.26;

        const trough = (x - pulseCenter + 0.42) / 0.2;
        y -= Math.exp(-trough * trough) * 0.08;

        positions[i * 3 + 1] = y;
      }
    }
    this.waveGeo.attributes.position.needsUpdate = true;
  }

  updateProbeCable(time) {
    if (!this.probeCable) return;
    const positions = this.probeCable.geometry.attributes.position.array;
    const count = positions.length / 3;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const arc = Math.sin(Math.PI * t);
      positions[i * 3] = -0.92 * t;
      positions[i * 3 + 1] = -0.1 * arc +
        (this.reduceMotion ? 0 : Math.sin(time * 0.9 + t * Math.PI) * 0.012 * arc);
      positions[i * 3 + 2] = 0.05 * arc;
    }
    this.probeCable.geometry.attributes.position.needsUpdate = true;
  }

  updateBeam(time) {
    this.stage.updateMatrixWorld(true);

    this.tipVec.copy(this.tipLocal);
    this.probeHead.localToWorld(this.tipVec);
    this.targetVec.setFromMatrixPosition(this.examTarget.matrixWorld);

    const positions = this.beamGeo.attributes.position.array;
    positions[0] = this.tipVec.x;
    positions[1] = this.tipVec.y;
    positions[2] = this.tipVec.z;
    positions[3] = this.targetVec.x;
    positions[4] = this.targetVec.y;
    positions[5] = this.targetVec.z;
    this.beamGeo.attributes.position.needsUpdate = true;

    this.dirVec.copy(this.tipVec).sub(this.targetVec);
    const length = Math.max(this.dirVec.length(), 0.001);
    this.dirVec.divideScalar(length);

    this.beamCone.position.copy(this.targetVec).add(this.tipVec).multiplyScalar(0.5);
    this.beamCone.quaternion.setFromUnitVectors(this.upVec, this.dirVec);
    this.beamCone.scale.set(1, length, 1);

    this.beamBeads.forEach((bead, index) => {
      const phase = this.reduceMotion ? (index + 1) / 4 : (time * 0.45 + index / 3) % 1;
      bead.position.lerpVectors(this.targetVec, this.tipVec, phase);
      bead.material.opacity = this.reduceMotion
        ? 0.28
        : 0.2 + 0.3 * Math.sin(phase * Math.PI);
    });
  }

  animate() {
    if (!this.running) return;
    this.frameId = requestAnimationFrame(this.animateBound);

    const now = performance.now();
    const delta = Math.min((now - this.lastFrame) / 1000, 0.05);
    this.lastFrame = now;
    const time = this.reduceMotion ? 0 : (now - this.startTime) / 1000;
    this.updateScanBoost(delta);
    const boost = this.reduceMotion ? 0 : this.scanBoost;

    const rotationEase = 1 - Math.pow(0.001, delta);
    this.deviceGroup.rotation.x += (this.targetRotationX - this.deviceGroup.rotation.x) * rotationEase;
    this.deviceGroup.rotation.y += (this.targetRotationY - this.deviceGroup.rotation.y) * rotationEase;

    if (this.reduceMotion) {
      this.deviceGroup.position.y = 0.05;
      if (this.particles) {
        this.particles.rotation.set(0, 0, 0);
        this.particles.material.opacity = 0.12;
      }
      this.probeArm.rotation.z = -0.42;
      this.probeHead.rotation.y = 0;
      this.probeHead.rotation.z = 0;
      this.scanArc.rotation.z = 0;
      this.responseRing.material.opacity = 0.1;
      this.responseRing.scale.set(1, 1, 1);
      this.responseRingTwo.material.opacity = 0.06;
      this.responseRingTwo.scale.set(1, 1, 1);
      this.scanSweep.rotation.z = 0;
      this.scanSweep.material.opacity = 0.26;
      this.grid.material.opacity = 0.2;
      this.scanLight.intensity = 0.3;
      this.emitter.material.opacity = 0.75;
      this.beamCone.material.opacity = 0.06;
      this.beamLine.material.opacity = 0.45;
      this.statusLeds.forEach((led, index) => {
        led.material.opacity = index === 0 ? 0.5 : 0.22;
      });
      this.hudBars.forEach((bar, index) => {
        const height = 0.12 + (index % 3) * 0.06;
        bar.scale.y = height;
        bar.position.y = -0.4 + height / 2;
      });
    } else {
      this.deviceGroup.position.y = 0.05 + Math.sin(time * 0.8) * 0.035;
      this.probeArm.rotation.z = -0.42 + Math.sin(time * 0.55) * 0.055;
      this.probeHead.rotation.y = Math.sin(time * 0.4) * 0.07;
      this.probeHead.rotation.z = Math.sin(time * 0.45 + 0.8) * 0.05;
      this.scanArc.rotation.z = time * 0.55;

      const scan = 0.5 + 0.5 * Math.sin(time * 1.05 - 0.8);
      if (this.particles) {
        this.particles.rotation.y = time * 0.035;
        this.particles.rotation.x = Math.sin(time * 0.12) * 0.01;
        this.particles.material.opacity = 0.1 + scan * 0.05 + boost * 0.08;
      }
      this.responseRing.material.opacity = 0.08 + scan * 0.22 + boost * 0.2;
      const ringScale = 1 + scan * 0.06 + boost * 0.09;
      this.responseRing.scale.set(ringScale, ringScale, 1);

      const innerScan = 0.5 + 0.5 * Math.sin(time * 0.92 + 1.4);
      this.responseRingTwo.material.opacity = 0.05 + innerScan * 0.18 + boost * 0.12;
      const innerScale = 0.94 + innerScan * 0.1 + boost * 0.04;
      this.responseRingTwo.scale.set(innerScale, innerScale, 1);

      this.scanSweep.rotation.z = -time * 0.42;
      this.scanSweep.material.opacity = 0.28 + scan * 0.3 + boost * 0.12;
      this.grid.material.opacity = 0.16 + scan * 0.07;
      this.scanLight.intensity = 0.28 + scan * 0.5 + boost * 0.5;
      this.emitter.material.opacity = 0.55 + scan * 0.4 + boost * 0.2;
      this.beamCone.material.opacity = 0.04 + scan * 0.045;
      this.beamLine.material.opacity = 0.34 + scan * 0.22 + boost * 0.14;

      this.statusLeds.forEach((led, index) => {
        const pulse = 0.5 + 0.5 * Math.sin(time * 1.6 - index * 0.7);
        led.material.opacity = 0.18 + pulse * 0.45;
      });
      this.hudBars.forEach((bar, index) => {
        const height = 0.1 + (0.5 + 0.5 * Math.sin(time * 1.2 + index * 0.55)) * 0.46;
        bar.scale.y = height;
        bar.position.y = -0.4 + height / 2;
      });
    }

    this.updateWaveform(time);
    this.updateProbeCable(time);

    const cameraEase = 1 - Math.pow(0.002, delta);
    const targetCamX = this.reduceMotion ? 0 : this.pointerX * 0.16;
    const targetCamY = 0.68 + (this.reduceMotion ? 0 : -this.pointerY * 0.09);
    const targetCamZ = this.reduceMotion ? 6.3 : 6.3 + Math.sin(time * 0.32) * 0.06;
    this.camera.position.x += (targetCamX - this.camera.position.x) * cameraEase;
    this.camera.position.y += (targetCamY - this.camera.position.y) * cameraEase;
    this.camera.position.z += (targetCamZ - this.camera.position.z) * cameraEase;
    this.camera.lookAt(0, 0, 0);

    this.updateBeam(time);
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.stop();

    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }

    this.container.removeEventListener("mousemove", this.bound.mousemove);
    this.container.removeEventListener("mouseleave", this.bound.mouseleave);
    this.container.removeEventListener("touchmove", this.bound.touchmove);
    this.container.removeEventListener("touchend", this.bound.touchend);
    this.container.removeEventListener("touchcancel", this.bound.touchcancel);
    window.removeEventListener("resize", this.bound.resize);
    document.removeEventListener("visibilitychange", this.bound.visibility);
    window.removeEventListener("beforeunload", this.bound.beforeUnload);

    const scenarioSelector = document.getElementById("scenarioSelector");
    if (scenarioSelector) {
      scenarioSelector.removeEventListener("change", this.bound.scenarioChange);
    }
    const scanButton = document.getElementById("scanBiomarkerBtn");
    if (scanButton) {
      scanButton.removeEventListener("click", this.bound.scanClick);
    }

    if (this.motionQuery) {
      if (this.motionQuery.removeEventListener) {
        this.motionQuery.removeEventListener("change", this.bound.motionChange);
      } else if (this.motionQuery.removeListener) {
        this.motionQuery.removeListener(this.bound.motionChange);
      }
    }

    this.resources.forEach((resource) => {
      if (resource && typeof resource.dispose === "function") resource.dispose();
    });
    this.resources.length = 0;

    if (this.renderer) {
      this.renderer.dispose();
      const canvas = this.renderer.domElement;
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }

    if (this.container && this.container.__medicalDevice3D === this) {
      delete this.container.__medicalDevice3D;
    }

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.stage = null;
    this.deviceGroup = null;
    this.particles = null;
  }
}

window.MedicalDevice3D = MedicalDevice3D;

document.addEventListener("DOMContentLoaded", () => {
  new MedicalDevice3D("threeHeroCanvas");
});
