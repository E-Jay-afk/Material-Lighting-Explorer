
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import GUI from 'lil-gui';
import { vertexShader, fragmentShader } from './shaders.js';
import { setupGuiPanel } from './gui-controls.js';

// ======================================================
// 1. SCENE
// ======================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111827);

// ======================================================
// 2. CAMERA
// ======================================================

const container = document.getElementById('scene-container');

const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
camera.position.set(0, 2, 5);
camera.lookAt(0, 0, 0);

// ======================================================
// 3. RENDERER
// ======================================================

const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

container.appendChild(renderer.domElement);

// ======================================================
// 4. CAMERA CONTROLS
// ======================================================

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// ======================================================
// 5. GUI
// ======================================================

const gui = new GUI();
gui.title('Material & Lighting Explorer');

// ======================================================
// 6. MATERIAL SETTINGS
// ======================================================

const materialSettings = {
    model: 'Phong / Blinn-Phong',
    preset: 'Plastic',
    roughness: 0.25,
    metalness: 0.0,
    wireframe: false
};

const materialPresets = {
    Plastic: { color: '#38bdf8', roughness: 0.25, metalness: 0.0 },
    Metal: { color: '#c0c0c0', roughness: 0.2, metalness: 1.0 },
    Rubber: { color: '#292929', roughness: 0.9, metalness: 0.0 },
    Wood: { color: '#8b4513', roughness: 0.8, metalness: 0.0 }
};

const materialColorSettings = { color: '#38bdf8' };

// ======================================================
// 7. SHADING SETTINGS
// ======================================================

const shadingSettings = {
    model: 'Phong',
    shininess: 32,
    specularStrength: 1
};

// ======================================================
// 8. EXPLANATION PANEL
// ======================================================

const explanationTitle = document.getElementById('explanation-title');
const explanationDescription = document.getElementById('explanation-description');

function updateExplanation(title, description) {
    if (!explanationTitle || !explanationDescription) return;

    explanationTitle.textContent = title;
    explanationDescription.textContent = description;
}

function refreshExplanation() {

    if (materialSettings.model === 'MeshStandardMaterial (PBR)') {
        updateExplanation(
            'Physically Based Rendering (PBR)',
            `The sphere is using Three.js MeshStandardMaterial.
            Roughness: ${materialSettings.roughness.toFixed(2)}.
            Metalness: ${materialSettings.metalness.toFixed(2)}.
            Roughness controls how broad or sharp reflections appear,
            while metalness controls how metallic the surface behaves.`
        );
        return;
    }

    if (shadingSettings.model === 'Blinn-Phong') {
        updateExplanation(
            'Blinn-Phong Shading',
            'Blinn-Phong calculates specular highlights using a halfway vector between the light direction and viewing direction.'
        );
    } else {
        updateExplanation(
            'Phong Shading',
            'Phong shading combines ambient, diffuse and specular lighting. Its specular component uses the reflected light direction to calculate highlights.'
        );
    }
}

// ======================================================
// 9. GEOMETRY AND SHADER MATERIAL
// ======================================================

const geometry = new THREE.SphereGeometry(1, 64, 64);

const diffuseShaderMaterial = new THREE.ShaderMaterial({

    uniforms: {
        objectColor: { value: new THREE.Color(0x38bdf8) },

        ambientColor: { value: new THREE.Color(0xffffff) },
        ambientIntensity: { value: 0.5 },

        directionalLightColor: { value: new THREE.Color(0xffffff) },
        directionalLightIntensity: { value: 2.0 },
        directionalLightDirection: { value: new THREE.Vector3() },

        pointLightColor: { value: new THREE.Color(0xffffff) },
        pointLightIntensity: { value: 20 },
        pointLightPosition: { value: new THREE.Vector3() },
        pointLightDistance: { value: 100 },
        pointLightDecay: { value: 2 },

        spotLightColor: { value: new THREE.Color(0xffffff) },
        spotLightIntensity: { value: 40 },
        spotLightPosition: { value: new THREE.Vector3() },
        spotLightDirection: { value: new THREE.Vector3() },
        spotLightDistance: { value: 100 },
        spotLightDecay: { value: 2 },
        spotLightAngle: { value: Math.PI / 6 },
        spotLightPenumbra: { value: 0.3 },

        shininess: { value: 32 },
        specularStrength: { value: 1 },

        shadingModel: { value: 0 },
        debugMode: { value: 0 }
    },

    vertexShader,
    fragmentShader,
    wireframe: false
});

// ======================================================
// 10. OTHER MATERIALS
// ======================================================

const pbrMaterial = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.25,
    metalness: 0.0,
    wireframe: false
});

const normalMaterial = new THREE.MeshNormalMaterial();

// ======================================================
// 11. SPHERE
// ======================================================

const sphere = new THREE.Mesh(geometry, diffuseShaderMaterial);

sphere.castShadow = true;
sphere.receiveShadow = true;

scene.add(sphere);

// ======================================================
// 12. DEBUG SETTINGS AND MATERIAL SWITCHING
// ======================================================

const debugSettings = {
    view: 'Normal Rendering',
    showLightHelpers: false
};

function updateDebugView() {

    const view = debugSettings.view;

    if (view === 'Surface Normals') {
        sphere.material = normalMaterial;
        diffuseShaderMaterial.uniforms.debugMode.value = 0;
        return;
    }

    if (view === 'Normal Rendering') {
        sphere.material =
            materialSettings.model === 'MeshStandardMaterial (PBR)'
                ? pbrMaterial
                : diffuseShaderMaterial;

        diffuseShaderMaterial.uniforms.debugMode.value = 0;
        return;
    }

    sphere.material = diffuseShaderMaterial;

    const modes = {
        'Ambient Only': 1,
        'Diffuse Only': 2,
        'Specular Only': 3
    };

    diffuseShaderMaterial.uniforms.debugMode.value = modes[view] ?? 0;
}

// ======================================================
// 13. MATERIAL GUI
// ======================================================

const materialFolder = gui.addFolder('Material');

materialFolder.add(materialSettings, 'model', [
    'Phong / Blinn-Phong',
    'MeshStandardMaterial (PBR)'
])
.name('Material Model')
.onChange(() => {
    updateDebugView();
    refreshExplanation();
});

materialFolder.addColor(materialColorSettings, 'color')
.name('Object Colour')
.onChange((value) => {
    diffuseShaderMaterial.uniforms.objectColor.value.set(value);
    pbrMaterial.color.set(value);
});

materialFolder.add(materialSettings, 'roughness', 0, 1, 0.01)
.name('PBR Roughness')
.onChange((value) => {
    pbrMaterial.roughness = value;
    refreshExplanation();
});

materialFolder.add(materialSettings, 'metalness', 0, 1, 0.01)
.name('PBR Metalness')
.onChange((value) => {
    pbrMaterial.metalness = value;
    refreshExplanation();
});

materialFolder.add(materialSettings, 'wireframe')
.name('Wireframe')
.onChange((value) => {
    diffuseShaderMaterial.wireframe = value;
    pbrMaterial.wireframe = value;
    normalMaterial.wireframe = value;
});

materialFolder.add(materialSettings, 'preset', [
    'Plastic', 'Metal', 'Rubber', 'Wood'
])
.name('Material Preset')
.onChange((name) => {

    const preset = materialPresets[name];

    materialColorSettings.color = preset.color;

    diffuseShaderMaterial.uniforms.objectColor.value.set(preset.color);
    pbrMaterial.color.set(preset.color);

    pbrMaterial.roughness = preset.roughness;
    pbrMaterial.metalness = preset.metalness;

    materialSettings.roughness = preset.roughness;
    materialSettings.metalness = preset.metalness;

    materialFolder.controllersRecursive().forEach((controller) => {
        controller.updateDisplay();
    });

    refreshExplanation();
});

materialFolder.open();

// ======================================================
// 14. FLOOR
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
// 15. AMBIENT LIGHT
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
// 16. DIRECTIONAL LIGHT
// ======================================================

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);

directionalLight.position.set(3, 4, 5);
directionalLight.target.position.set(0, 0, 0);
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
// 17. POINT LIGHT
// ======================================================

const pointLight = new THREE.PointLight(0xffffff, 20, 100, 2);

pointLight.position.set(-3, 3, 3);
pointLight.castShadow = true;

pointLight.shadow.mapSize.set(512, 512);
pointLight.shadow.bias = -0.0005;
pointLight.shadow.normalBias = 0.02;

scene.add(pointLight);

const pointMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffff00 })
);

scene.add(pointMarker);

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
// 18. SPOTLIGHT
// ======================================================

const spotLight = new THREE.SpotLight(
    0xffffff, 40, 100, Math.PI / 6, 0.3, 2
);

spotLight.position.set(3, 5, -3);
spotLight.target.position.set(0, 0, 0);
spotLight.castShadow = true;

spotLight.shadow.mapSize.set(1024, 1024);
spotLight.shadow.bias = -0.0005;
spotLight.shadow.normalBias = 0.02;

scene.add(spotLight);
scene.add(spotLight.target);

const spotMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xff5555 })
);

scene.add(spotMarker);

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

const spotTargetFolder = spotFolder.addFolder('Aim Direction');

spotTargetFolder.add(spotLight.target.position, 'x', -10, 10, 0.1)
.name('Target X');

spotTargetFolder.add(spotLight.target.position, 'y', -10, 10, 0.1)
.name('Target Y');

spotTargetFolder.add(spotLight.target.position, 'z', -10, 10, 0.1)
.name('Target Z');

spotTargetFolder.open();
spotFolder.open();
lightingFolder.open();

// ======================================================
// 19. PHONG AND BLINN-PHONG CONTROLS
// ======================================================

const shadingFolder = gui.addFolder('Shading Model');

shadingFolder.add(shadingSettings, 'model', [
    'Phong', 'Blinn-Phong'
])
.name('Illumination Model')
.onChange((value) => {
    diffuseShaderMaterial.uniforms.shadingModel.value =
        value === 'Phong' ? 0 : 1;

    refreshExplanation();
});

shadingFolder.add(shadingSettings, 'shininess', 1, 128, 1)
.name('Shininess')
.onChange((value) => {
    diffuseShaderMaterial.uniforms.shininess.value = value;
});

shadingFolder.add(shadingSettings, 'specularStrength', 0, 3, 0.01)
.name('Specular Strength')
.onChange((value) => {
    diffuseShaderMaterial.uniforms.specularStrength.value = value;
});

shadingFolder.open();

// ======================================================
// 20. SHADOW CONTROLS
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
// 21. DEBUG VIEWS
// ======================================================

const debugFolder = gui.addFolder('Debug Views');

debugFolder.add(debugSettings, 'view', [
    'Normal Rendering',
    'Surface Normals',
    'Ambient Only',
    'Diffuse Only',
    'Specular Only'
])
.name('Visualisation')
.onChange(updateDebugView);

// Direction arrows point from each light towards its target.
const directionalArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(),
    2,
    0x00ff00
);

const spotlightArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(),
    2,
    0xff5555
);

scene.add(directionalArrow);
scene.add(spotlightArrow);

directionalArrow.visible = false;
spotlightArrow.visible = false;

debugFolder.add(debugSettings, 'showLightHelpers')
.name('Show Light Directions')
.onChange((visible) => {
    directionalArrow.visible = visible;
    spotlightArrow.visible = visible;
});

debugFolder.open();

// ======================================================
// 22. EXPLANATION INITIALISATION
// ======================================================

refreshExplanation();

// ======================================================
// 23. RESPONSIVE RENDERING
// ======================================================

function resizeRenderer() {

    const width = container.clientWidth || window.innerWidth;
    const header = document.querySelector('header');

    const availableHeight =
        window.innerHeight - (header ? header.offsetHeight : 0);

    const height = container.clientHeight || availableHeight;

    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

window.addEventListener('resize', resizeRenderer);
resizeRenderer();

// ======================================================
// 24. LIGHT POSITION AND DIRECTION HELPERS
// ======================================================

const worldPosition = new THREE.Vector3();
const worldTarget = new THREE.Vector3();

const viewPosition = new THREE.Vector3();
const viewDirection = new THREE.Vector3();

function updatePositionUniform(light, uniformName) {

    light.getWorldPosition(worldPosition);

    viewPosition
        .copy(worldPosition)
        .applyMatrix4(camera.matrixWorldInverse);

    diffuseShaderMaterial.uniforms[uniformName].value.copy(viewPosition);
}

function updateDirectionUniform(light, target, uniformName) {

    light.getWorldPosition(worldPosition);
    target.getWorldPosition(worldTarget);

    viewDirection
        .subVectors(worldTarget, worldPosition)
        .normalize()
        .transformDirection(camera.matrixWorldInverse);

    diffuseShaderMaterial.uniforms[uniformName].value.copy(viewDirection);
}

// ======================================================
// 25. MOBILE-FRIENDLY GUI CONTROLS
// ======================================================

setupGuiPanel(gui);

// ======================================================
// 26. ANIMATION LOOP
// ======================================================

function animate() {

    requestAnimationFrame(animate);

    controls.update();

    camera.updateMatrixWorld(true);

    directionalLight.updateMatrixWorld(true);
    directionalLight.target.updateMatrixWorld(true);
    pointLight.updateMatrixWorld(true);
    spotLight.updateMatrixWorld(true);
    spotLight.target.updateMatrixWorld(true);

    // AMBIENT
    diffuseShaderMaterial.uniforms.ambientColor.value.copy(ambientLight.color);
    diffuseShaderMaterial.uniforms.ambientIntensity.value = ambientLight.intensity;

    // DIRECTIONAL
    diffuseShaderMaterial.uniforms.directionalLightColor.value.copy(
        directionalLight.color
    );

    diffuseShaderMaterial.uniforms.directionalLightIntensity.value =
        directionalLight.intensity;

    updateDirectionUniform(
        directionalLight,
        directionalLight.target,
        'directionalLightDirection'
    );

    // POINT
    diffuseShaderMaterial.uniforms.pointLightColor.value.copy(pointLight.color);
    diffuseShaderMaterial.uniforms.pointLightIntensity.value = pointLight.intensity;
    diffuseShaderMaterial.uniforms.pointLightDistance.value = pointLight.distance;
    diffuseShaderMaterial.uniforms.pointLightDecay.value = pointLight.decay;

    updatePositionUniform(pointLight, 'pointLightPosition');

    // SPOTLIGHT
    diffuseShaderMaterial.uniforms.spotLightColor.value.copy(spotLight.color);
    diffuseShaderMaterial.uniforms.spotLightIntensity.value = spotLight.intensity;
    diffuseShaderMaterial.uniforms.spotLightDistance.value = spotLight.distance;
    diffuseShaderMaterial.uniforms.spotLightDecay.value = spotLight.decay;
    diffuseShaderMaterial.uniforms.spotLightAngle.value = spotLight.angle;
    diffuseShaderMaterial.uniforms.spotLightPenumbra.value = spotLight.penumbra;

    updatePositionUniform(spotLight, 'spotLightPosition');

    updateDirectionUniform(
        spotLight,
        spotLight.target,
        'spotLightDirection'
    );

    // LIGHT MARKERS
    pointMarker.position.copy(pointLight.position);
    spotMarker.position.copy(spotLight.position);

    // DIRECTION ARROWS
    directionalLight.getWorldPosition(worldPosition);
    directionalLight.target.getWorldPosition(worldTarget);

    viewDirection.subVectors(worldTarget, worldPosition).normalize();

    directionalArrow.position.copy(worldPosition);
    directionalArrow.setDirection(viewDirection);

    spotLight.getWorldPosition(worldPosition);
    spotLight.target.getWorldPosition(worldTarget);

    viewDirection.subVectors(worldTarget, worldPosition).normalize();

    spotlightArrow.position.copy(worldPosition);
    spotlightArrow.setDirection(viewDirection);

    // RENDER
    renderer.render(scene, camera);
}

animate();

console.log('Material & Lighting Explorer initialized!');
