// Tile Design Configurations (L: Light, HL: Highlight, D: Dark)
const designConfigs = [
    { L: [[1,1],[1,2],[1,3],[1,4],[2,1],[2,2],[2,3],[2,4],[3,1],[3,2],[3,3],[3,4]], HL: [[4,1],[4,2],[4,3],[4,4]], D: [[5,1],[5,2],[5,3],[5,4]] },
    { L: [[1,1],[1,2],[1,3],[1,4],[2,1],[3,1],[4,1],[3,4],[4,4],[2,4],[5,1],[5,2],[5,3],[5,4]], HL: [[3,1],[3,2],[3,3],[2,2],[4,1]] },
    { L: [[2,1],[2,2],[2,3],[2,4],[4,1],[4,2],[4,3],[4,4]], HL: [[3,1],[3,2],[3,3],[3,4]], D: [[1,1],[1,2],[1,3],[1,4],[2,1]] },
    { L: [], HL: [[2,2],[2,3],[3,2],[3,3],[4,2],[4,3]], D: [[1,1],[1,2],[1,3],[1,4],[2,1],[3,1],[4,1],[5,1],[5,2],[5,3],[5,4]] },
    { L: [[1,1],[1,2],[1,3],[1,4],[2,1],[3,1],[4,1],[5,1],[5,2],[5,3],[5,4],[6,1],[6,2],[6,3],[6,4],[7,1],[7,2],[7,3],[7,4]] },
    { L: [[2,2],[2,3],[3,2],[3,3],[4,2],[4,3]], HL: [], D: [[1,1],[1,2],[1,3],[1,4],[2,1],[3,1],[4,1],[5,1],[5,2],[5,3],[5,4]] },
    { L: [[1,1],[1,2],[1,3],[1,4],[2,1],[3,1],[4,1],[5,1],[5,2],[5,3],[5,4],[6,1],[6,2],[6,3],[6,4],[7,1],[7,2],[7,3],[7,4]] },
    { L: [[4,1],[1,1],[1,2],[1,3],[1,4],[2,1],[3,1],[5,2],[5,3],[5,1],[2,4],[3,4],[4,4],[5,4]], HL: [[2,2],[2,3],[3,2],[3,3],[4,2]] },
    { L: [[6,1],[6,2],[6,3],[6,4],[7,1],[7,2],[7,3],[7,4]], HL: [[2,2],[2,3],[3,2],[3,3],[4,2],[4,3]], D: [[4,1],[1,1],[1,2],[5,1]] },
    { L: [[6,1],[6,2],[6,3],[6,4],[4,1],[4,2],[4,3],[4,4],[2,1],[2,2],[2,3],[2,4]], HL: [], D: [[1,1],[1,2],[1,3],[1,4],[2,1]] },
    { L: [[1,1],[1,2],[1,3],[1,4],[2,1],[3,1],[2,2],[2,3],[2,4],[3,2],[3,3],[3,4],[4,2],[4,3],[4,4]], HL: [], D: [[5,1],[5,2]] },
    { L: [[2,1],[1,4],[1,2],[2,3],[3,2],[3,4],[4,1],[4,3],[5,2],[5,4],[6,1],[6,3],[7,2],[7,4]], HL: [], D: [[1,1],[3,1],[2,2]] }
];

// Room Dimensions: 6ft x 6ft width/depth, 10ft height
const ROOM_W = 6;
const ROOM_D = 6;
const ROOM_H = 10;

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0e12);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(4, 5, 7);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.physicallyCorrectLights = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2 - 0.02;
controls.minDistance = 2;
controls.maxDistance = 14;
controls.target.set(0, ROOM_H / 2 - 1, 0);

// ============================================================
// REALISTIC LIGHTING + MATERIALS
// ============================================================
const ambientLight = new THREE.HemisphereLight(0xffffff, 0x6f7780, 1.15);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfff4df, 2.2);
sunLight.position.set(3, 9, 4);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 30;
sunLight.shadow.camera.left = -10;
sunLight.shadow.camera.right = 10;
sunLight.shadow.camera.top = 12;
sunLight.shadow.camera.bottom = -4;
sunLight.shadow.bias = -0.00015;
scene.add(sunLight);

const ceilingLight = new THREE.PointLight(0xfff6e8, 35, 18, 2);
ceilingLight.position.set(0, ROOM_H - 0.25, 0);
ceilingLight.castShadow = true;
ceilingLight.shadow.mapSize.width = 1024;
ceilingLight.shadow.mapSize.height = 1024;
scene.add(ceilingLight);

const vanityLight = new THREE.PointLight(0xffffff, 16, 8, 2);
vanityLight.position.set(0, 5.3, -1.9);
scene.add(vanityLight);

const fillLight = new THREE.PointLight(0xddeeff, 7, 12, 2);
fillLight.position.set(-3, 5, 2);
scene.add(fillLight);

// Default Tile pattern generator for fallback (no dark grid lines)
function createTileTexture(isDark = false, repeatX = 3, repeatY = 3) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isDark ? '#333b42' : '#eceff1';
    ctx.fillRect(0, 0, 1024, 1024);

    const tile = 256;
    for (let y = 0; y < 1024; y += tile) {
        for (let x = 0; x < 1024; x += tile) {
            const baseV = isDark ? 50 : 232;
            const v = baseV + Math.floor(Math.random() * 7);
            ctx.fillStyle = `rgb(${v},${v+1},${v+2})`;
            ctx.fillRect(x, y, tile, tile);
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.encoding = THREE.sRGBEncoding;
    return texture;
}

function createCustomTileTexture(imgElement, repeatX = 3, repeatY = 3) {
    const texture = new THREE.Texture(imgElement);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.encoding = THREE.sRGBEncoding;
    texture.needsUpdate = true;
    return texture;
}

const defaultDarkTex = createTileTexture(true, 3, 3);
const defaultHighlightTex = createTileTexture(false, 3, 1);
const defaultLightTex = createTileTexture(false, 3, 4);

const floorMat = new THREE.MeshPhysicalMaterial({
    map: defaultLightTex,
    roughness: 0.32,
    metalness: 0,
    clearcoat: 0.12,
    clearcoatRoughness: 0.25
});

const woodMat = new THREE.MeshPhysicalMaterial({
    color: 0x9a6b43,
    roughness: 0.48,
    clearcoat: 0.08
});

const woodDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x6b4529,
    roughness: 0.52
});

const whiteCeramic = new THREE.MeshPhysicalMaterial({
    color: 0xf7f7f4,
    roughness: 0.16,
    metalness: 0,
    clearcoat: 0.38,
    clearcoatRoughness: 0.12
});

const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8edf0,
    roughness: 0.12,
    metalness: 1.0,
    clearcoat: 0.65,
    clearcoatRoughness: 0.08
});

const blackMat = new THREE.MeshPhysicalMaterial({
    color: 0x16191d,
    roughness: 0.22,
    metalness: 0.15
});

function makeBasin() {
    const pts = [
        new THREE.Vector2(0.02, 0),
        new THREE.Vector2(0.27, 0),
        new THREE.Vector2(0.40, 0.07),
        new THREE.Vector2(0.46, 0.18),
        new THREE.Vector2(0.45, 0.28),
        new THREE.Vector2(0.38, 0.34),
        new THREE.Vector2(0.20, 0.37),
        new THREE.Vector2(0.06, 0.35)
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    return new THREE.Mesh(geo, whiteCeramic);
}

function addCabinetDetails(group) {
    [-0.9, 0.9].forEach(x => {
        const drawer = new THREE.Mesh(
            new THREE.BoxGeometry(1.48, 0.68, 0.035),
            woodDarkMat
        );
        drawer.position.set(x, 1.18, -3.03);
        group.add(drawer);

        const handle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.025, 0.32, 16),
            chromeMat
        );
        handle.rotation.z = Math.PI / 2;
        handle.position.set(x, 1.18, -3.08);
        group.add(handle);
    });
}

const roomGroup = new THREE.Group();

// Floor
const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
roomGroup.add(floor);

// Ceiling
const ceilingMat = new THREE.MeshPhysicalMaterial({ map: defaultLightTex, roughness: 0.42 });
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), ceilingMat);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.y = ROOM_H;
roomGroup.add(ceiling);

// Function to create a 7-ft wall divided into 3 vertical sections without dark seam lines
function createDividedWall(width, height) {
    const wallGroup = new THREE.Group();

    const bottomMat = new THREE.MeshPhysicalMaterial({ map: defaultDarkTex, roughness: 0.42 });
    const highlightMat = new THREE.MeshPhysicalMaterial({ map: defaultHighlightTex, roughness: 0.42 });
    const topMat = new THREE.MeshPhysicalMaterial({ map: defaultLightTex, roughness: 0.42 });

    // Bottom 3 ft section
    const bottomMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, 3), bottomMat);
    bottomMesh.position.set(0, 1.5, 0.001);
    bottomMesh.receiveShadow = true;
    wallGroup.add(bottomMesh);

    // Highlight 1 ft section
    const highlightMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, 1), highlightMat);
    highlightMesh.position.set(0, 3.5, 0.001);
    highlightMesh.receiveShadow = true;
    wallGroup.add(highlightMesh);

    // Top remaining section
    const topMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, 6), topMat);
    topMesh.position.set(0, 7, 0.001);
    topMesh.receiveShadow = true;
    wallGroup.add(topMesh);

    wallGroup.materials = { bottom: bottomMat, highlight: highlightMat, top: topMat };
    return wallGroup;
}

// Back Wall
const backWall = createDividedWall(ROOM_W, ROOM_H);
backWall.position.set(0, 0, -ROOM_D / 2);
roomGroup.add(backWall);

// Front Wall
const frontWall = createDividedWall(ROOM_W, ROOM_H);
frontWall.rotation.y = Math.PI;
frontWall.position.set(0, 0, ROOM_D / 2);
roomGroup.add(frontWall);

// Left Wall
const leftWall = createDividedWall(ROOM_D, ROOM_H);
leftWall.rotation.y = Math.PI / 2;
leftWall.position.set(-ROOM_W / 2, 0, 0);
roomGroup.add(leftWall);

// Right Wall
const rightWall = createDividedWall(ROOM_D, ROOM_H);
rightWall.rotation.y = -Math.PI / 2;
rightWall.position.set(ROOM_W / 2, 0, 0);
roomGroup.add(rightWall);

// Handle Generate Button Click & Apply Uploaded Tiles
document.getElementById('generate-btn').addEventListener('click', () => {
    const darkInput = document.getElementById('dark-tile-input');
    const highlightInput = document.getElementById('highlight-tile-input');
    const lightInput = document.getElementById('light-tile-input');

    const walls = [backWall, frontWall, leftWall, rightWall];

    if (darkInput.files && darkInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const newTex = createCustomTileTexture(img, 3, 3);
                walls.forEach(w => {
                    w.materials.bottom.map = newTex;
                    w.materials.bottom.needsUpdate = true;
                });
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(darkInput.files[0]);
    }

    if (highlightInput.files && highlightInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const newTex = createCustomTileTexture(img, 3, 1);
                walls.forEach(w => {
                    w.materials.highlight.map = newTex;
                    w.materials.highlight.needsUpdate = true;
                });
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(highlightInput.files[0]);
    }

    if (lightInput.files && lightInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const newTex = createCustomTileTexture(img, 3, 4);
                walls.forEach(w => {
                    w.materials.top.map = newTex;
                    w.materials.top.needsUpdate = true;
                });
                floor.material.map = newTex;
                floor.material.needsUpdate = true;
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(lightInput.files[0]);
    }
});

// ============================================================
// REALISTIC VANITY
// ============================================================
const vanityGroup = new THREE.Group();

const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 2.2, 1.5),
    woodMat
);
cabinet.position.set(0, 1.1, -2.25);
cabinet.castShadow = true;
cabinet.receiveShadow = true;
vanityGroup.add(cabinet);

const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(3.35, 0.12, 1.38),
    woodDarkMat
);
plinth.position.set(0, 0.07, -2.25);
vanityGroup.add(plinth);

const counter = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 0.16, 1.62),
    whiteCeramic
);
counter.position.set(0, 2.22, -2.25);
counter.castShadow = true;
counter.receiveShadow = true;
vanityGroup.add(counter);

addCabinetDetails(vanityGroup);

[-0.9, 0.9].forEach(bx => {
    const basin = makeBasin();
    basin.scale.set(1, 0.82, 1);
    basin.position.set(bx, 2.26, -2.25);
    basin.castShadow = true;
    basin.receiveShadow = true;
    vanityGroup.add(basin);

    const drain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.008, 24),
        blackMat
    );
    drain.position.set(bx, 2.60, -2.25);
    vanityGroup.add(drain);

    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx, 2.55, -2.57),
        new THREE.Vector3(bx, 2.78, -2.57),
        new THREE.Vector3(bx, 2.82, -2.43),
        new THREE.Vector3(bx, 2.66, -2.36)
    ]);
    const pipe = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.026, 12, false),
        chromeMat
    );
    pipe.castShadow = true;
    vanityGroup.add(pipe);

    const faucetBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, 0.08, 24),
        chromeMat
    );
    faucetBase.position.set(bx, 2.55, -2.57);
    vanityGroup.add(faucetBase);
});

const mirrorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 3.05, 0.10),
    blackMat
);
mirrorFrame.position.set(0, 5.5, -2.94);
vanityGroup.add(mirrorFrame);

const mirrorGeo = new THREE.PlaneGeometry(2.03, 2.82);
const mirror = new THREE.Reflector(mirrorGeo, {
    clipBias: 0.003,
    textureWidth: Math.min(window.innerWidth * window.devicePixelRatio, 2048),
    textureHeight: Math.min(window.innerHeight * window.devicePixelRatio, 2048),
    color: 0x8fa0aa
});
mirror.position.set(0, 5.5, -2.885);
vanityGroup.add(mirror);

roomGroup.add(vanityGroup);

// ============================================================
// REALISTIC SHOWER
// ============================================================
const showerGroup = new THREE.Group();

const mixerPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.035, 32),
    chromeMat
);
mixerPlate.rotation.z = Math.PI / 2;
mixerPlate.position.set(2.94, 4.0, 0.5);
showerGroup.add(mixerPlate);

const mixerHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.30, 24),
    chromeMat
);
mixerHandle.rotation.z = Math.PI / 2;
mixerHandle.position.set(2.80, 4.0, 0.5);
showerGroup.add(mixerHandle);

const showerPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.92, 4.08, 0.5),
    new THREE.Vector3(2.92, 7.4, 0.5),
    new THREE.Vector3(2.72, 8.45, 0.5)
]);
const showerPipe = new THREE.Mesh(
    new THREE.TubeGeometry(showerPipeCurve, 32, 0.035, 12, false),
    chromeMat
);
showerGroup.add(showerPipe);

const showerHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.055, 48),
    chromeMat
);
showerHead.position.set(2.65, 9.0, 0.5);
showerGroup.add(showerHead);

const showerFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.008, 48),
    new THREE.MeshPhysicalMaterial({
        color: 0xdde4e8,
        roughness: 0.2,
        metalness: 0.65
    })
);
showerFace.position.set(2.65, 8.965, 0.5);
showerGroup.add(showerFace);

roomGroup.add(showerGroup);

// ============================================================
// REALISTIC WALL-HUNG TOILET
// ============================================================
const toiletGroup = new THREE.Group();

const concealedTank = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 2.2, 1.4),
    ceilingMat
);
concealedTank.position.set(-2.85, 1.4, 0);
toiletGroup.add(concealedTank);

const flushPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.42, 0.52),
    chromeMat
);
flushPlate.position.set(-2.68, 2.2, 0);
toiletGroup.add(flushPlate);

const btn1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.12, 0.17),
    blackMat
);
btn1.position.set(-2.655, 2.25, 0.12);
toiletGroup.add(btn1);

const btn2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.12, 0.17),
    blackMat
);
btn2.position.set(-2.655, 2.25, -0.12);
toiletGroup.add(btn2);

const toiletProfile = [
    new THREE.Vector2(0.05, 0),
    new THREE.Vector2(0.55, 0),
    new THREE.Vector2(0.68, 0.08),
    new THREE.Vector2(0.72, 0.22),
    new THREE.Vector2(0.70, 0.40),
    new THREE.Vector2(0.62, 0.62),
    new THREE.Vector2(0.48, 0.76),
    new THREE.Vector2(0.28, 0.82)
];
const toiletGeo = new THREE.LatheGeometry(toiletProfile, 48);
const toiletBowl = new THREE.Mesh(toiletGeo, whiteCeramic);
toiletBowl.rotation.z = Math.PI / 2;
toiletBowl.rotation.y = Math.PI / 2;
toiletBowl.position.set(-2.70, 0.95, 0);
toiletBowl.scale.set(1, 1, 0.95);
toiletBowl.castShadow = true;
toiletBowl.receiveShadow = true;
toiletGroup.add(toiletBowl);

const seatOuter = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.68, 48),
    whiteCeramic
);
seatOuter.rotation.x = -Math.PI / 2;
seatOuter.scale.set(1, 1.0, 0.86);
seatOuter.position.set(-2.1, 1.58, 0);
toiletGroup.add(seatOuter);

const seatLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.66, 0.055, 48, 1, false, 0, Math.PI * 2),
    whiteCeramic
);
seatLid.scale.set(1, 0.08, 0.86);
seatLid.rotation.x = Math.PI / 2;
seatLid.position.set(-2.1, 1.63, -0.02);
toiletGroup.add(seatLid);

const sprayHolder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.10, 20),
    chromeMat
);
sprayHolder.rotation.z = Math.PI / 2;
sprayHolder.position.set(-2.68, 1.6, 0.8);
toiletGroup.add(sprayHolder);

const sprayNozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.025, 0.28, 20),
    chromeMat
);
sprayNozzle.rotation.x = Math.PI / 4;
sprayNozzle.position.set(-2.65, 1.55, 0.82);
toiletGroup.add(sprayNozzle);

roomGroup.add(toiletGroup);

scene.add(roomGroup);

// Camera views
const defaultCamPos = new THREE.Vector3(3.5, 4.5, 5.5);
const defaultTarget = new THREE.Vector3(0, 4, 0);

document.getElementById('reset-view-btn').addEventListener('click', () => {
    camera.position.copy(defaultCamPos);
    controls.target.copy(defaultTarget);
    controls.update();
});

let lightsOn = true;
document.getElementById('toggle-light-btn').addEventListener('click', () => {
    lightsOn = !lightsOn;
    ambientLight.intensity = lightsOn ? 1.15 : 0.12;
    sunLight.intensity = lightsOn ? 2.2 : 0.25;
    ceilingLight.intensity = lightsOn ? 35 : 0;
    vanityLight.intensity = lightsOn ? 16 : 0;
    fillLight.intensity = lightsOn ? 7 : 0;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();