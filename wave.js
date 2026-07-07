// Pehli line wala import hata diya hai

// Selecting container and canvas based on your exact CSS ID selector
const container = document.getElementById('wave-container');
const canvas = container.querySelector('canvas');

// Scene setup
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(0, 3, 7); 
camera.lookAt(0, -1, 0);

// Renderer setup
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Creating a dense grid plane
const geometry = new THREE.PlaneGeometry(55, 24, 55, 25);
geometry.rotateX(-Math.PI / 2); // Lay it down flat

// Cache initial vertex positions
const count = geometry.attributes.position.count;
const positionAttribute = geometry.attributes.position;
const initialY = new Float32Array(count);

for (let i = 0; i < count; i++) {
    initialY[i] = positionAttribute.getY(i);
}

// Material matched with your CSS color variable --accent-purple
const material = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6, 
    wireframe: true, 
    transparent: true,
    opacity: 0.35
});

const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);

// Clock for smooth runtime calculations
const clock = new THREE.Clock();

// Animation Loop
function animate() {
    const elapsedTime = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
        const x = positionAttribute.getX(i);
        const z = positionAttribute.getZ(i);

        const primaryWave = Math.sin(x * 0.25 + elapsedTime * 1.4) * 1.1;
        const crossWave = Math.cos(z * 0.2 + elapsedTime * 1.0) * 0.7;
        const noiseWave = Math.sin((x + z) * 0.15 + elapsedTime * 0.8) * 0.4;

        positionAttribute.setY(i, initialY[i] + primaryWave + crossWave + noiseWave);
    }

    geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

// Responsiveness
window.addEventListener('resize', () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
});

// Run
animate();


(() => {
    document.addEventListener("DOMContentLoaded", () => {
        const container = document.getElementById('threeJsSkillsWave');
        if (!container) return;

        // 1. Scene, Camera, and Renderer Setup
        const scene = new THREE.Scene();
        
        let width = container.clientWidth;
        let height = container.clientHeight;
        
        const camera = new THREE.PerspectiveCamera(75, width / height, 1, 1200);
        camera.position.z = 850;
        camera.position.y = 320; 

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // --- DYNAMIC GLOW DOT CREATOR (Canvas Sprite Generator) ---
        function createGlowTexture(hexColor) {
            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            
            const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
            gradient.addColorStop(0, hexColor);
            gradient.addColorStop(0.2, hexColor);
            gradient.addColorStop(0.5, 'rgba(138, 59, 242, 0.2)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, 64, 64);
            
            const texture = new THREE.CanvasTexture(canvas);
            return texture;
        }

        // Generate glowing materials for 3 distinct layers
        const purpleGlow = createGlowTexture('#b366ff'); // Top Layer
        const pinkGlow   = createGlowTexture('#ff2a85'); // NEW: Middle Layer (Neon Pink)
        const cyanGlow   = createGlowTexture('#00f0ff'); // Bottom Layer

        // 2. Wave Mesh Matrix Parameter Mapping
        const SEPARATION = 45; 
        const AMOUNTX = 90;   
        const AMOUNTY = 50;    
        const numParticles = AMOUNTX * AMOUNTY;

        // Data arrays for all 3 systems
        const posTop = new Float32Array(numParticles * 3);
        const posMiddle = new Float32Array(numParticles * 3); // NEW: Middle layer mesh array
        const posBottom = new Float32Array(numParticles * 3);
        const scales = new Float32Array(numParticles);

        let i = 0, j = 0;
        for (let ix = 0; ix < AMOUNTX; ix++) {
            for (let iy = 0; iy < AMOUNTY; iy++) {
                const xCoord = ix * SEPARATION - ((AMOUNTX * SEPARATION) / 2);
                const zCoord = iy * SEPARATION - ((AMOUNTY * SEPARATION) / 2);

                // Top Mesh Initial Mapping
                posTop[i] = xCoord;
                posTop[i + 1] = 120; 
                posTop[i + 2] = zCoord;

                // NEW: Middle Mesh Initial Mapping (Centered vertically between top and bottom)
                posMiddle[i] = xCoord;
                posMiddle[i + 1] = -30; 
                posMiddle[i + 2] = zCoord;

                // Bottom Mesh Initial Mapping
                posBottom[i] = xCoord;
                posBottom[i + 1] = -180; 
                posBottom[i + 2] = zCoord;

                scales[j] = 1;
                i += 3;
                j++;
            }
        }

        // 3. Creating Top Wave Geometry & Mesh
        const geomTop = new THREE.BufferGeometry();
        geomTop.setAttribute('position', new THREE.BufferAttribute(posTop, 3));
        geomTop.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

        const matTop = new THREE.PointsMaterial({
            size: 14, 
            map: purpleGlow,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending, 
            depthWrite: false
        });
        const waveTop = new THREE.Points(geomTop, matTop);
        scene.add(waveTop);

        // NEW: 4. Creating Middle Wave Geometry & Mesh (Neon Pink)
        const geomMiddle = new THREE.BufferGeometry();
        geomMiddle.setAttribute('position', new THREE.BufferAttribute(posMiddle, 3));
        geomMiddle.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

        const matMiddle = new THREE.PointsMaterial({
            size: 13, // Balanced mid-size particle glow
            map: pinkGlow,
            transparent: true,
            opacity: 0.65,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const waveMiddle = new THREE.Points(geomMiddle, matMiddle);
        scene.add(waveMiddle);

        // 5. Creating Bottom Wave Geometry & Mesh
        const geomBottom = new THREE.BufferGeometry();
        geomBottom.setAttribute('position', new THREE.BufferAttribute(posBottom, 3));
        geomBottom.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

        const matBottom = new THREE.PointsMaterial({
            size: 12,
            map: cyanGlow,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const waveBottom = new THREE.Points(geomBottom, matBottom);
        scene.add(waveBottom);

        let count = 0;

        // 6. Triple Wave Rendering Animation Loop
        function animate() {
            requestAnimationFrame(animate);

            const pTop = waveTop.geometry.attributes.position.array;
            const pMiddle = waveMiddle.geometry.attributes.position.array; // Middle references
            const pBottom = waveBottom.geometry.attributes.position.array;

            let idx = 0;

            for (let ix = 0; ix < AMOUNTX; ix++) {
                for (let iy = 0; iy < AMOUNTY; iy++) {
                    
                    // --- TOP PURPLE WAVE SHIFTS ---
                    pTop[idx + 1] = (Math.sin((ix + count) * 0.23) * 45) + 
                                    (Math.sin((iy + count) * 0.38) * 45) + 120;

                    // NEW: --- MIDDLE NEON PINK WAVE SHIFTS (Cross overlapping wave pattern) ---
                    pMiddle[idx + 1] = (Math.cos((ix + count) * 0.20) * 40) + 
                                       (Math.sin((iy - count) * 0.35) * 40) - 30;

                    // --- BOTTOM CYAN WAVE SHIFTS ---
                    pBottom[idx + 1] = (Math.sin((ix - count) * 0.18) * 35) + 
                                       (Math.sin((iy + count) * 0.32) * 35) - 180;

                    idx += 3;
                }
            }

            waveTop.geometry.attributes.position.needsUpdate = true;
            waveMiddle.geometry.attributes.position.needsUpdate = true; // Trigger buffer refresh
            waveBottom.geometry.attributes.position.needsUpdate = true;

            renderer.render(scene, camera);
            count += 0.03; 
        }

        // 7. Fluid Resize Refresher
        window.addEventListener('resize', () => {
            width = container.clientWidth;
            height = container.clientHeight;
            
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            
            renderer.setSize(width, height);
        });

        animate();
    });
})();