
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import GUI from 'lil-gui';
import { vertexShader, fragmentShader } from './shaders.js';

// ======================================================
// 1. SCENE
// ======================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111827);

// ======================================================
// 2. CAMERA
// ======================================================

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / (window.innerHeight - 110),
    0.1,
    1000
);

camera.position.set(0, 2, 5);
camera.lookAt(0, 0, 0);

// ======================================================
// 3. RENDERER AND SHADOW SETTINGS
// ======================================================

const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight - 110);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

document
    .getElementById('scene-container')
    .appendChild(renderer.domElement);

// ======================================================
// 4. CAMERA CONTROLS
// ======================================================

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// ======================================================
// 5. GUI
// ======================================================

const gui = new GUI();
gui.title('Material & Lighting Explorer');

// ======================================================
// 6. OBJECT AND MATERIAL
// ======================================================

const geometry = new THREE.SphereGeometry(1, 64, 64);

const material = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.4,
    metalness: 0.2
});

const diffuseShaderMaterial = new THREE.ShaderMaterial({
    uniforms: {
        lightDirection: {
            value: new THREE.Vector3()
        },
        objectColor: {
            value: new THREE.Color(0x38bdf8)
        },
        ambientColor: {
            value: new THREE.Color(0xffffff)
        },
        ambientIntensity: {
            value: 0.5
        }
    },

    vertexShader: vertexShader,
    fragmentShader: fragmentShader
});

const sphere = new THREE.Mesh(geometry, diffuseShaderMaterial);
sphere.castShadow = true;
sphere.receiveShadow = true;

scene.add(sphere);

// ======================================================
// 7. MATERIAL CONTROLS AND PRESETS
// ======================================================

const materialFolder = gui.addFolder('Material');

const materialSettings = {
    preset: 'Plastic'
};

const materialPresets = {
    Plastic: {
        color: '#38bdf8',
        roughness: 0.25,
        metalness: 0.0
    },

    Metal: {
        color: '#c0c0c0',
        roughness: 0.2,
        metalness: 1.0
    },

    Rubber: {
        color: '#292929',
        roughness: 0.9,
        metalness: 0.0
    },

    Wood: {
        color: '#8b4513',
        roughness: 0.8,
        metalness: 0.0
    }
};

materialFolder.addColor(material, 'color')
    .name('Colour')
    .onChange((value) => {
        diffuseShaderMaterial.uniforms.objectColor.value.set(value);
    });

materialFolder.add(material, 'roughness', 0, 1, 0.01)
    .name('Roughness');

materialFolder.add(material, 'metalness', 0, 1, 0.01)
    .name('Metalness');

materialFolder.add(material, 'wireframe')
    .name('Wireframe');

materialFolder.add(materialSettings, 'preset', [
    'Plastic',
    'Metal',
    'Rubber',
    'Wood'
])
    .name('Material Preset')
    .onChange((name) => {
        const preset = materialPresets[name];

        material.color.set(preset.color);
        material.roughness = preset.roughness;
        material.metalness = preset.metalness;

        diffuseShaderMaterial.uniforms.objectColor.value.set(preset.color);

        materialFolder.controllersRecursive().forEach((controller) => {
            controller.updateDisplay();
        });
    });

materialFolder.open();

// ======================================================
// 8. FLOOR
// ======================================================

const floorGeometry = new THREE.PlaneGeometry(20, 20);

const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x374151,
    roughness: 0.8
});

const floor = new THREE.Mesh(floorGeometry, floorMaterial);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.2;
floor.receiveShadow = true;

scene.add(floor);

// ======================================================
// 9. AMBIENT LIGHT
// ======================================================

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const lightingFolder = gui.addFolder('Lighting');

const ambientFolder = lightingFolder.addFolder('Ambient');

ambientFolder.add(ambientLight, 'intensity', 0, 3, 0.01)
    .name('Intensity');

ambientFolder.addColor(ambientLight, 'color')
    .name('Colour');

ambientFolder.open();

// ======================================================
// 10. DIRECTIONAL LIGHT
// ======================================================

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);

directionalLight.position.set(3, 4, 5);
directionalLight.castShadow = true;

directionalLight.shadow.mapSize.set(2048, 2048);
directionalLight.shadow.camera.left = -10;
directionalLight.shadow.camera.right = 10;
directionalLight.shadow.camera.top = 10;
directionalLight.shadow.camera.bottom = -10;
directionalLight.shadow.camera.near = 0.1;
directionalLight.shadow.camera.far = 30;
directionalLight.shadow.bias = -0.0002;
directionalLight.shadow.normalBias = 0.02;

scene.add(directionalLight);
scene.add(directionalLight.target);

const directionalFolder = lightingFolder.addFolder('Directional');

directionalFolder.add(directionalLight, 'intensity', 0, 5, 0.01)
    .name('Intensity');

directionalFolder.addColor(directionalLight, 'color')
    .name('Colour');

directionalFolder.add(directionalLight.position, 'x', -10, 10, 0.1)
    .name('Position X');

directionalFolder.add(directionalLight.position, 'y', -10, 10, 0.1)
    .name('Position Y');

directionalFolder.add(directionalLight.position, 'z', -10, 10, 0.1)
    .name('Position Z');

directionalFolder.open();

// ======================================================
// 11. POINT LIGHT
// ======================================================

const pointLight = new THREE.PointLight(
    0xffffff,
    20,
    100,
    2
);

pointLight.position.set(-3, 3, 3);
pointLight.castShadow = true;

pointLight.shadow.mapSize.set(512, 512);
pointLight.shadow.bias = -0.0005;
pointLight.shadow.normalBias = 0.02;

scene.add(pointLight);

// Visible marker for the point light
const pointMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffff00 })
);

scene.add(pointMarker);

// Point light controls
const pointFolder = lightingFolder.addFolder('Point Light');

pointFolder.add(pointLight, 'intensity', 0, 50, 0.5)
    .name('Intensity');

pointFolder.addColor(pointLight, 'color')
    .name('Colour');

pointFolder.add(pointLight, 'distance', 0, 100, 1)
    .name('Range');

pointFolder.add(pointLight, 'decay', 0, 4, 0.1)
    .name('Decay');

pointFolder.add(pointLight.position, 'x', -10, 10, 0.1)
    .name('Position X');

pointFolder.add(pointLight.position, 'y', -10, 10, 0.1)
    .name('Position Y');

pointFolder.add(pointLight.position, 'z', -10, 10, 0.1)
    .name('Position Z');

pointFolder.open();

// ======================================================
// 12. SPOT LIGHT
// ======================================================

const spotLight = new THREE.SpotLight(
    0xffffff,
    40,
    100,
    Math.PI / 6,
    0.3,
    2
);

spotLight.position.set(3, 5, -3);
spotLight.target.position.set(0, 0, 0);
spotLight.castShadow = true;

spotLight.shadow.mapSize.set(1024, 1024);
spotLight.shadow.bias = -0.0005;
spotLight.shadow.normalBias = 0.02;

scene.add(spotLight);
scene.add(spotLight.target);

// Visible marker for the spotlight
const spotMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xff5555 })
);

scene.add(spotMarker);

// Spotlight controls
const spotFolder = lightingFolder.addFolder('Spot Light');

const spotSettings = {
    angleDegrees: 30,
    softness: 0.3
};

spotFolder.add(spotLight, 'intensity', 0, 80, 0.5)
    .name('Intensity');

spotFolder.addColor(spotLight, 'color')
    .name('Colour');

spotFolder.add(spotLight, 'distance', 0, 100, 1)
    .name('Range');

spotFolder.add(spotLight, 'decay', 0, 4, 0.1)
    .name('Decay');

spotFolder.add(spotSettings, 'angleDegrees', 5, 80, 1)
    .name('Cutoff Angle')
    .onChange((value) => {
        spotLight.angle = THREE.MathUtils.degToRad(value);
    });

spotFolder.add(spotSettings, 'softness', 0, 1, 0.01)
    .name('Soft Edge')
    .onChange((value) => {
        spotLight.penumbra = value;
    });

spotFolder.add(spotLight.position, 'x', -10, 10, 0.1)
    .name('Position X');

spotFolder.add(spotLight.position, 'y', 0, 10, 0.1)
    .name('Position Y');

spotFolder.add(spotLight.position, 'z', -10, 10, 0.1)
    .name('Position Z');

spotFolder.open();
lightingFolder.open();

// ======================================================
// 13. SHADOW CONTROLS
// ======================================================

const shadowSettings = {
    enabled: true,
    directional: true,
    point: true,
    spotlight: true
};

const shadowFolder = gui.addFolder('Shadow Settings');

shadowFolder.add(shadowSettings, 'enabled')
    .name('Enable Shadows')
    .onChange((value) => {
        renderer.shadowMap.enabled = value;
    });

shadowFolder.add(shadowSettings, 'directional')
    .name('Directional Shadows')
    .onChange((value) => {
        directionalLight.castShadow = value;
    });

shadowFolder.add(shadowSettings, 'point')
    .name('Point Shadows')
    .onChange((value) => {
        pointLight.castShadow = value;
    });

shadowFolder.add(shadowSettings, 'spotlight')
    .name('Spotlight Shadows')
    .onChange((value) => {
        spotLight.castShadow = value;
    });

shadowFolder.open();

// ======================================================
// 14. ANIMATION LOOP
// ======================================================

function animate() {
    requestAnimationFrame(animate);

    controls.update();

    // Update the custom shader's directional light
    const lightDirection = new THREE.Vector3();

    directionalLight.getWorldDirection(lightDirection);

    diffuseShaderMaterial.uniforms.lightDirection.value
        .copy(lightDirection);

    // Update the custom shader's ambient light
    diffuseShaderMaterial.uniforms.ambientColor.value
        .copy(ambientLight.color);

    diffuseShaderMaterial.uniforms.ambientIntensity.value =
        ambientLight.intensity;

    // Keep the visible light markers attached to their lights
    pointMarker.position.copy(pointLight.position);
    spotMarker.position.copy(spotLight.position);

    renderer.render(scene, camera);
}

animate();

// ======================================================
// 15. RESPONSIVE RESIZING
// ======================================================

window.addEventListener('resize', () => {
    const width = window.innerWidth;
    const headerHeight = document.querySelector('header').offsetHeight;
    const height = window.innerHeight - headerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

console.log('Material & Lighting Explorer initialized!');
