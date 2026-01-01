import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { SolarSystem } from './SolarSystem';

class App {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private labelRenderer: CSS2DRenderer;
  private controls: OrbitControls;
  private solarSystem: SolarSystem;
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  private planetInfoElement: HTMLElement;
  private isZooming: boolean = false;
  private outerViewEnabled: boolean = true;

  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      10000
    );
    this.renderer = new THREE.WebGLRenderer({
      canvas: document.getElementById('canvas') as HTMLCanvasElement,
      antialias: true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setClearColor(0xf0f0f0);

    // Label renderer for planet names
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    document.getElementById('app')?.appendChild(this.labelRenderer.domElement);

    // Camera position - default to outer view showing entire solar system
    this.camera.position.set(0, 80, 200);

    // Controls - default to outer view settings
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 50; // Outer view min distance
    this.controls.maxDistance = 500; // Outer view max distance
    this.controls.autoRotate = false;
    this.controls.target.set(0, 0, 0); // Focus on sun

    // Raycaster for planet interaction
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    // Planet info element
    this.planetInfoElement = document.getElementById('planet-info') as HTMLElement;

    // Create solar system
    this.solarSystem = new SolarSystem(this.scene);

    // Add stars background
    this.addStars();

    // Event listeners
    this.setupEventListeners();

    // Start animation loop
    this.animate();
  }

  private addStars(): void {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
      color: 0x666666,
      size: 0.3,
      sizeAttenuation: false
    });

    const starsVertices: number[] = [];
    for (let i = 0; i < 5000; i++) {
      const x = (Math.random() - 0.5) * 2000;
      const y = (Math.random() - 0.5) * 2000;
      const z = (Math.random() - 0.5) * 2000;
      starsVertices.push(x, y, z);
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    this.scene.add(stars);
  }

  private setupEventListeners(): void {
    window.addEventListener('resize', () => this.onWindowResize());
    
    this.renderer.domElement.addEventListener('mousemove', (event) => {
      this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      this.checkPlanetHover();
    });

    // Click to zoom on planets
    this.renderer.domElement.addEventListener('click', (event) => {
      this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      this.checkPlanetClick();
    });

    // Setup planet selection buttons
    this.setupPlanetButtons();
    
    // Setup outer view toggle
    this.setupOuterViewToggle();
  }

  private setupOuterViewToggle(): void {
    const toggleButton = document.getElementById('outer-view-toggle');
    if (!toggleButton) return;

    toggleButton.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement;
      this.outerViewEnabled = target.checked;
      this.switchView();
    });

    // Set initial state
    (toggleButton as HTMLInputElement).checked = this.outerViewEnabled;
  }

  private switchView(): void {
    if (this.isZooming) return;

    this.isZooming = true;
    const startPosition = this.camera.position.clone();
    const startTarget = this.controls.target.clone();

    let endPosition: THREE.Vector3;
    let endTarget: THREE.Vector3;

    if (this.outerViewEnabled) {
      // Outer view - show entire solar system
      endPosition = new THREE.Vector3(0, 80, 200);
      endTarget = new THREE.Vector3(0, 0, 0);
      this.controls.minDistance = 50;
      this.controls.maxDistance = 500;
    } else {
      // Close view - around sun orbit
      endPosition = new THREE.Vector3(0, 30, 80);
      endTarget = new THREE.Vector3(0, 0, 0);
      this.controls.minDistance = 10;
      this.controls.maxDistance = 200;
    }

    const duration = 1500;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const ease = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      this.camera.position.lerpVectors(startPosition, endPosition, ease);
      this.controls.target.lerpVectors(startTarget, endTarget, ease);
      this.controls.update();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isZooming = false;
        this.controls.target.copy(endTarget);
        this.controls.update();
      }
    };

    animate();
  }

  private setupPlanetButtons(): void {
    const planetButtons = document.getElementById('planet-buttons');
    if (!planetButtons) return;

    // Add Sun button
    const sunButton = document.createElement('button');
    sunButton.textContent = '☉ Sun';
    sunButton.className = 'planet-btn';
    sunButton.onclick = () => this.zoomToPlanet(null);
    planetButtons.appendChild(sunButton);

    // Add planet buttons
    this.solarSystem.getPlanetData().forEach((planetData) => {
      const button = document.createElement('button');
      button.textContent = `🪐 ${planetData.name}`;
      button.className = 'planet-btn';
      button.onclick = () => this.zoomToPlanet(planetData.name);
      planetButtons.appendChild(button);
    });
  }

  private checkPlanetClick(): void {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.solarSystem.getAllPlanetMeshes(), false);

    if (intersects.length > 0) {
      const planet = this.solarSystem.getPlanetByMesh(intersects[0].object as THREE.Mesh);
      if (planet) {
        this.zoomToPlanet(planet.name);
      }
    } else {
      // Check if clicking on sun
      const sunIntersects = this.raycaster.intersectObject(this.solarSystem.getSun(), false);
      if (sunIntersects.length > 0) {
        this.zoomToPlanet(null);
      }
    }
  }

  private zoomToPlanet(planetName: string | null): void {
    if (this.isZooming) return;

    this.isZooming = true;
    this.controls.autoRotate = false;

    let target: THREE.Object3D | null = null;
    let zoomDistance: number;

    if (planetName) {
      target = this.solarSystem.getPlanetByName(planetName);
      if (!target) {
        this.isZooming = false;
        return;
      }
      const planetData = this.solarSystem.getPlanetByMesh(target as THREE.Mesh);
      zoomDistance = (planetData?.size || 1) * 8;
    } else {
      target = this.solarSystem.getSun();
      zoomDistance = 15;
    }

    // Animate camera to planet
    const startPosition = this.camera.position.clone();
    const startTarget = this.controls.target.clone();
    
    const targetPosition = new THREE.Vector3();
    if (target) {
      target.getWorldPosition(targetPosition);
    }
    
    const direction = new THREE.Vector3().subVectors(targetPosition, startPosition).normalize();
    const endPosition = targetPosition.clone().add(direction.multiplyScalar(zoomDistance));
    endPosition.y = targetPosition.y + zoomDistance * 0.3;

    const duration = 2000; // 2 seconds
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease in out)
      const ease = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      this.camera.position.lerpVectors(startPosition, endPosition, ease);
      this.controls.target.lerpVectors(startTarget, targetPosition, ease);
      this.controls.update();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isZooming = false;
        // Set controls to look at the planet
        this.controls.target.copy(targetPosition);
        this.controls.update();
      }
    };

    animate();
  }

  private checkPlanetHover(): void {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.solarSystem.getAllPlanetMeshes(), false);

    if (intersects.length > 0) {
      const planet = this.solarSystem.getPlanetByMesh(intersects[0].object as THREE.Mesh);
      if (planet) {
        this.showPlanetInfo(planet);
      }
    } else {
      this.hidePlanetInfo();
    }
  }

  private showPlanetInfo(planet: { name: string; distance: number; size: number; speed: number }): void {
    this.planetInfoElement.innerHTML = `
      <div class="planet-name">${planet.name}</div>
      <div class="planet-details">
        Distance: ${planet.distance.toFixed(1)} AU<br>
        Size: ${planet.size.toFixed(2)}x Earth<br>
        Orbital Speed: ${planet.speed.toFixed(2)}
      </div>
    `;
  }

  private hidePlanetInfo(): void {
    this.planetInfoElement.innerHTML = '<p>Hover over planets to see information</p>';
  }

  private onWindowResize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
  }

  private animate(): void {
    requestAnimationFrame(() => this.animate());

    // Update solar system (planet orbits)
    this.solarSystem.update();

    // Update controls
    this.controls.update();

    // Render
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }
}

// Initialize app
new App();

