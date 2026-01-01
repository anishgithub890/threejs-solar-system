# Solar System - Interactive 3D Visualization

A fully interactive 3D solar system built with Three.js and TypeScript. Explore all 8 planets orbiting the sun with smooth camera controls and real-time animations.

## Features

- 🌞 **Complete Solar System**: All 8 planets (Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune) with accurate orbital mechanics
- 🎮 **Interactive Controls**: 
  - Left Click + Drag: Rotate the camera view
  - Right Click + Drag: Pan the view
  - Mouse Wheel: Zoom in/out
- 🔍 **Planet Information**: Hover over planets to see their details
- ✨ **Visual Effects**: 
  - Glowing sun with emissive material
  - Saturn's rings
  - Starfield background
  - Orbital path guides
- 🎨 **Realistic Appearance**: Planets with proper colors and sizes (scaled for visualization)

## Installation

1. Navigate to the project directory:
```bash
cd threejs-solar-system
```

2. Install dependencies:
```bash
npm install
```

## Development

Start the development server:
```bash
npm run dev
```

The application will open automatically in your browser at `http://localhost:3001`

## Build

Build for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Technologies

- **Three.js**: 3D graphics library
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tool and dev server
- **OrbitControls**: Camera controls for Three.js

## Project Structure

```
threejs-solar-system/
├── src/
│   ├── main.ts          # Application entry point
│   └── SolarSystem.ts   # Solar system logic and planet creation
├── index.html           # HTML template
├── style.css            # Styling
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript configuration
└── vite.config.ts       # Vite configuration
```

## Controls

- **Left Mouse Button + Drag**: Rotate the camera around the scene
- **Right Mouse Button + Drag**: Pan the camera
- **Mouse Wheel**: Zoom in and out
- **Hover**: Move mouse over planets to see information

## Notes

- Planet sizes and distances are scaled for better visualization (not to real-world scale)
- Orbital speeds are adjusted for smooth animation
- The sun rotates slowly for visual effect
- All planets rotate on their axes while orbiting

Enjoy exploring the solar system! 🚀

