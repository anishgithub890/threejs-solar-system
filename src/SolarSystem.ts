import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

interface PlanetData {
  name: string;
  distance: number; // in scaled units
  size: number; // radius in scaled units
  speed: number; // orbital speed multiplier
  color: number;
  emissive?: number;
  hasRings?: boolean;
}

export class SolarSystem {
  private scene: THREE.Scene;
  private sun!: THREE.Mesh;
  private planets: Map<THREE.Mesh, PlanetData> = new Map();
  private planetMeshes: THREE.Mesh[] = [];
  private planetLabels: Map<THREE.Mesh, CSS2DObject> = new Map();
  private time: number = 0;

  // Planet data (scaled for visualization) with realistic colors
  private planetData: PlanetData[] = [
    {
      name: 'Mercury',
      distance: 15,
      size: 0.38,
      speed: 4.15,
      color: 0x8c7853 // Gray-brown rocky surface
    },
    {
      name: 'Venus',
      distance: 20,
      size: 0.95,
      speed: 1.62,
      color: 0xffc649 // Yellow-orange with clouds
    },
    {
      name: 'Earth',
      distance: 25,
      size: 1.0,
      speed: 1.0,
      color: 0x4a90e2 // Blue oceans
    },
    {
      name: 'Mars',
      distance: 30,
      size: 0.53,
      speed: 0.53,
      color: 0xcd5c5c // Red-orange surface
    },
    {
      name: 'Jupiter',
      distance: 40,
      size: 2.5,
      speed: 0.08,
      color: 0xd8ca9d // Cream and brown bands
    },
    {
      name: 'Saturn',
      distance: 50,
      size: 2.1,
      speed: 0.03,
      color: 0xfad5a5, // Pale gold
      hasRings: true
    },
    {
      name: 'Uranus',
      distance: 60,
      size: 1.6,
      speed: 0.01,
      color: 0x4fd0e7 // Cyan blue
    },
    {
      name: 'Neptune',
      distance: 70,
      size: 1.5,
      speed: 0.006,
      color: 0x4166f5 // Deep blue
    }
  ];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.createSun();
    this.createPlanets();
    this.addLighting();
  }

  private createSun(): void {
    const sunGeometry = new THREE.SphereGeometry(3, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: 0xffd700
    });
    this.sun = new THREE.Mesh(sunGeometry, sunMaterial);
    this.scene.add(this.sun);

    // Add sun label
    const sunLabelDiv = document.createElement('div');
    sunLabelDiv.className = 'planet-label';
    sunLabelDiv.textContent = 'Sun';
    sunLabelDiv.style.color = '#333';
    sunLabelDiv.style.fontSize = '16px';
    sunLabelDiv.style.fontWeight = 'bold';
    sunLabelDiv.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
    sunLabelDiv.style.padding = '4px 8px';
    sunLabelDiv.style.borderRadius = '4px';
    sunLabelDiv.style.pointerEvents = 'none';
    sunLabelDiv.style.userSelect = 'none';
    sunLabelDiv.style.whiteSpace = 'nowrap';
    sunLabelDiv.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
    
    const sunLabel = new CSS2DObject(sunLabelDiv);
    sunLabel.position.set(0, 4, 0);
    this.sun.add(sunLabel);

    // Add sun glow
    const glowGeometry = new THREE.SphereGeometry(3.5, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.scene.add(glow);
  }

  private createPlanets(): void {
    this.planetData.forEach((data) => {
      // Create planet with enhanced colors
      const planetGeometry = new THREE.SphereGeometry(data.size, 64, 64);
      
      // Enhanced materials with more realistic properties
      let planetMaterial: THREE.MeshStandardMaterial;
      
      if (data.name === 'Jupiter') {
        // Jupiter with bands
        planetMaterial = new THREE.MeshStandardMaterial({
          color: data.color,
          roughness: 0.9,
          metalness: 0.1
        });
      } else if (data.name === 'Saturn') {
        // Saturn with rings
        planetMaterial = new THREE.MeshStandardMaterial({
          color: data.color,
          roughness: 0.8,
          metalness: 0.15
        });
      } else if (data.name === 'Earth') {
        // Earth with blue oceans
        planetMaterial = new THREE.MeshStandardMaterial({
          color: data.color,
          roughness: 0.7,
          metalness: 0.1
        });
      } else {
        planetMaterial = new THREE.MeshStandardMaterial({
          color: data.color,
          roughness: 0.8,
          metalness: 0.2
        });
      }
      
      const planet = new THREE.Mesh(planetGeometry, planetMaterial);
      
      // Create orbit path (visual guide)
      const orbitCurve = new THREE.EllipseCurve(
        0, 0,
        data.distance, data.distance,
        0, 2 * Math.PI,
        false,
        0
      );
      const orbitPoints = orbitCurve.getPoints(100);
      const orbitGeometry = new THREE.BufferGeometry().setFromPoints(
        orbitPoints.map(p => new THREE.Vector3(p.x, 0, p.y))
      );
      const orbitMaterial = new THREE.LineBasicMaterial({
        color: 0xcccccc,
        transparent: true,
        opacity: 0.5
      });
      const orbit = new THREE.Line(orbitGeometry, orbitMaterial);
      this.scene.add(orbit);

      // Initial position
      planet.position.set(data.distance, 0, 0);
      this.scene.add(planet);

      // Add planet name label
      const labelDiv = document.createElement('div');
      labelDiv.className = 'planet-label';
      labelDiv.textContent = data.name;
      labelDiv.style.color = '#333';
      labelDiv.style.fontSize = '14px';
      labelDiv.style.fontWeight = 'bold';
      labelDiv.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
      labelDiv.style.padding = '4px 8px';
      labelDiv.style.borderRadius = '4px';
      labelDiv.style.pointerEvents = 'none';
      labelDiv.style.userSelect = 'none';
      labelDiv.style.whiteSpace = 'nowrap';
      labelDiv.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
      
      const label = new CSS2DObject(labelDiv);
      label.position.set(0, data.size + 1, 0);
      planet.add(label);
      this.planetLabels.set(planet, label);

      // Add rings for Saturn with better color
      if (data.hasRings) {
        const ringGeometry = new THREE.RingGeometry(data.size * 1.2, data.size * 2, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
          color: 0xc0c0c0, // Silver-gray rings
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        planet.add(ring);
      }

      this.planets.set(planet, data);
      this.planetMeshes.push(planet);
    });
  }

  private addLighting(): void {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.2);
    this.scene.add(ambientLight);

    // Point light from sun
    const sunLight = new THREE.PointLight(0xffffff, 2, 1000);
    sunLight.position.set(0, 0, 0);
    this.scene.add(sunLight);

    // Directional light from sun
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(0, 0, 0);
    this.scene.add(directionalLight);
  }

  public update(): void {
    this.time += 0.01;

    // Rotate sun
    this.sun.rotation.y += 0.005;

    // Update planet positions
    this.planets.forEach((data, planet) => {
      const angle = this.time * data.speed;
      const x = Math.cos(angle) * data.distance;
      const z = Math.sin(angle) * data.distance;
      planet.position.set(x, 0, z);
      
      // Rotate planet
      planet.rotation.y += 0.01;
    });
  }

  public getAllPlanetMeshes(): THREE.Mesh[] {
    return this.planetMeshes;
  }

  public getPlanetByMesh(mesh: THREE.Mesh): PlanetData | undefined {
    return this.planets.get(mesh);
  }

  public getPlanetByName(name: string): THREE.Mesh | null {
    for (const [mesh, data] of this.planets.entries()) {
      if (data.name === name) {
        return mesh;
      }
    }
    return null;
  }

  public getSun(): THREE.Mesh {
    return this.sun;
  }

  public getAllPlanets(): Map<THREE.Mesh, PlanetData> {
    return this.planets;
  }

  public getPlanetData(): PlanetData[] {
    return this.planetData;
  }
}

