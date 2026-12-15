const Paper3D = (() => {
  const WIDTH = 800;
  const HEIGHT = 900;

  const container = document.getElementById("paper3d-back");

  const frontContainer = document.getElementById("paper3d-front");

  let animationFrame;
  let startTime = 0;
  let completion;

  // 1. CREATE THE 3D SCENE

  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(
    -WIDTH / 2,
    WIDTH / 2,
    HEIGHT / 2,
    -HEIGHT / 2,
    0.1,
    3000,
  );

  camera.position.set(0, 0, 1500);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  container.appendChild(renderer.domElement);

  // FRONT RENDERING LAYER

  const frontRenderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
  });

  frontRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  frontRenderer.setClearColor(0x000000, 0);
  frontRenderer.outputColorSpace = THREE.SRGBColorSpace;

  frontContainer.appendChild(frontRenderer.domElement);

  renderer.localClippingEnabled = true;
  frontRenderer.localClippingEnabled = true;

  // 2. LIGHTING

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.6);

  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xfff5e6, 1.2);

  mainLight.position.set(-350, 500, 800);

  scene.add(mainLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);

  fillLight.position.set(400, -200, 500);

  scene.add(fillLight);

  // 3. RESPONSIVE RENDERING

  function resize() {
    const stage = document.getElementById("bouquet-stage");

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    const scale = Math.min(
      stage.clientWidth / WIDTH,
      stage.clientHeight / HEIGHT,
    );

    if (!scale) return;

    camera.left = -width / (2 * scale);
    camera.right = width / (2 * scale);

    camera.top = height / (2 * scale);
    camera.bottom = -height / (2 * scale);

    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);

    frontRenderer.setSize(
      frontContainer.clientWidth,
      frontContainer.clientHeight,
      false,
    );

    renderLayers();
  }

  // 4. ANIMATION HELPERS

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function ease(value) {
    const t = clamp(value);

    return t * t * (3 - 2 * t);
  }

  function progress(time, start, duration) {
    return ease((time - start) / duration);
  }

  // 5. CREATE TWO NEWSPAPER SHEETS

  function createSheet(seed, angle, depth) {
    const width = 720;
    const height = 780;

    const geometry = new THREE.PlaneGeometry(width, height, 64, 80);

    // Vertex shading for subtle paper depth

    const colors = new Float32Array(geometry.attributes.position.count * 3);

    colors.fill(1);

    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.MeshStandardMaterial({
      map: VintageNewspaper.texture(seed),

      color: 0xffffff,

      roughness: 0.95,

      vertexColors: true,

      metalness: 0,

      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);

    mesh.frustumCulled = false;

    const originalPositions = geometry.attributes.position.array.slice();

    const sheet = {
      mesh,
      geometry,
      originalPositions,
      width,
      height,
      angle,
      depth,
    };

    mesh.visible = false;

    scene.add(mesh);

    return sheet;
  }

  const firstSheet = createSheet(1898, (13 * Math.PI) / 180, -8);

  const secondSheet = createSheet(1899, (-16 * Math.PI) / 180, 0);

  const sheets = [firstSheet, secondSheet];

  // 6. PAPER CLIPPING PLANES

  const backClip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);

  const frontClip = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

  let wrappingStarted = false;

  // RENDER BACK AND FRONT PAPER LAYERS

  function renderLayers() {
    if (!wrappingStarted) {
      sheets.forEach((sheet) => {
        sheet.mesh.material.clippingPlanes = [];
      });

      renderer.render(scene, camera);

      frontRenderer.clear();

      return;
    }

    // Paper behind the flowers

    sheets.forEach((sheet) => {
      sheet.mesh.material.clippingPlanes = [backClip];
    });

    renderer.render(scene, camera);

    // Paper in front of the flowers

    sheets.forEach((sheet) => {
      sheet.mesh.material.clippingPlanes = [frontClip];
    });

    frontRenderer.render(scene, camera);
  }

  // 7. PAPER PREPARATION FOLD

  function prepareSheet(sheet, amount) {
    const positions = sheet.geometry.attributes.position;

    const original = sheet.originalPositions;

    // Reset paper shading before each frame

    const colors = sheet.geometry.attributes.color;

    colors.array.fill(1);

    colors.needsUpdate = true;

    const creaseY = -sheet.height * 0.24;

    const bendRadius = 24;

    const foldAngle = amount * Math.PI * 0.94;

    for (let i = 0; i < positions.count; i++) {
      const index = i * 3;

      const x = original[index];
      const y = original[index + 1];

      let newY = y;
      let newZ = 0;

      if (y < creaseY && foldAngle > 0.0001) {
        const distance = creaseY - y;

        const curvedLength = bendRadius * foldAngle;

        if (distance <= curvedLength) {
          const theta = distance / bendRadius;

          newY = creaseY - bendRadius * Math.sin(theta);

          newZ = bendRadius * (1 - Math.cos(theta));
        } else {
          const remaining = distance - curvedLength;

          newY =
            creaseY -
            bendRadius * Math.sin(foldAngle) -
            remaining * Math.cos(foldAngle);

          newZ =
            bendRadius * (1 - Math.cos(foldAngle)) +
            remaining * Math.sin(foldAngle);
        }
      }

      positions.setXYZ(i, x, newY, newZ);
    }

    positions.needsUpdate = true;

    sheet.geometry.computeVertexNormals();
  }

  // 8. PAPER ARRIVAL

  function arriveSheet(sheet, amount, direction, preparation) {
    sheet.mesh.visible = amount > 0;

    sheet.mesh.position.set(
      direction * 22,

      lerp(-80, -15, amount) - preparation * 65,

      lerp(650, sheet.depth, amount),
    );

    const scale = lerp(2.2, 1, amount);

    sheet.mesh.scale.set(scale, scale, scale);

    sheet.mesh.rotation.set(
      lerp(0.35, 0, amount),

      lerp(0.08, 0, amount),

      sheet.angle + (1 - amount) * 0.12,
    );

    sheet.mesh.material.transparent = true;

    sheet.mesh.material.opacity = Math.min(amount * 4, 1);
  }

  // 9. TWO-STAGE NATURAL PAPER FOLDING

  const FOLD_END = 12.6;

  const NECK_Y = -190;

  function foldSide(sheet, amount, side) {
    const positions = sheet.geometry.attributes.position;

    const original = sheet.originalPositions;

    sheet.mesh.updateMatrixWorld(true);

    const inverse = sheet.mesh.matrixWorld.clone().invert();

    const point = new THREE.Vector3();

    for (let i = 0; i < positions.count; i++) {
      const localX = original[i * 3];

      // Affect only the selected side

      if (side * localX <= 0) continue;

      point.set(positions.getX(i), positions.getY(i), positions.getZ(i));

      point.applyMatrix4(sheet.mesh.matrixWorld);

      const u = clamp(Math.abs(localX) / (sheet.width / 2));

      const lower = ease((120 - point.y) / 300);

      const upper = u ** 3 * ease((300 - point.y) / 210);

      // Preserve natural neck formation

      const neck = ease(1 - Math.abs(point.y - NECK_Y) / 180);

      // Slightly refine the bottom wrapping

      const bottom = ease((NECK_Y - 45 - point.y) / 100);

      const radius =
        lerp(108, 67, neck) - 6 * bottom + (sheet.depth === 0 ? 3 : 0);

      // Curl the paper across the front

      const theta = u * Math.PI * 1.18;

      const targetX = side * radius * Math.sin(theta);

      const targetZ =
        -46 * Math.cos(theta) + (side > 0 ? 9 : 0) + sheet.depth * 0.25;

      const blend = lower * amount;

      point.x = lerp(
        point.x - side * 45 * upper * amount,

        targetX,

        blend,
      );

      point.z = lerp(
        point.z + 55 * upper * amount,

        targetZ,

        blend,
      );

      point.y -= 12 * upper * amount * (1 - lower);

      // 9A. SMOOTH AND BALANCED PAPER SHAPE

      const wing = ease((point.y - 20) / 170);

      const edge = ease((u - 0.72) / 0.28);

      // Smooth the outer silhouette
      const wingCompression = 0.09 * wing + 0.05 * wing * edge;

      point.x *= 1 - wingCompression * amount;

      // Naturally rounded upper corners
      point.y -= 18 * wing * Math.pow(u, 2) * amount;

      // 9B. NATURAL PAPER EDGE CURL

      const crease = Math.sin(u * Math.PI * 4 + point.y / 100);

      point.z +=
        amount *
        (12 * edge * wing + 2 * crease * Math.sin(Math.PI * u) * lower);

      // 9C. SOFT OVERLAPPING PAPER SHADING

      const shade =
        1 -
        amount *
          lower *
          (0.055 * Math.sin(Math.PI * u) ** 2 + (side < 0 ? 0.045 * edge : 0));

      sheet.geometry.attributes.color.setXYZ(i, shade, shade, shade);

      // Apply final vertex position

      point.applyMatrix4(inverse);

      positions.setXYZ(i, point.x, point.y, point.z);
    }

    positions.needsUpdate = true;

    sheet.geometry.attributes.color.needsUpdate = true;

    sheet.geometry.computeVertexNormals();
  }

  // 10. LEFT PAPER FOLDS TOWARDS RIGHT

  function wrapLeft(sheet, amount) {
    const positions = sheet.geometry.attributes.position;

    sheet.mesh.updateMatrixWorld(true);

    const inverse = sheet.mesh.matrixWorld.clone().invert();

    const point = new THREE.Vector3();

    for (let i = 0; i < positions.count; i++) {
      point.set(positions.getX(i), positions.getY(i), positions.getZ(i));

      point.applyMatrix4(sheet.mesh.matrixWorld);

      // Keep main paper behind flowers

      point.z = lerp(
        point.z,

        -65 + sheet.depth + positions.getZ(i) * 0.08,

        amount,
      );

      // Lower excessive upper paper

      point.y -= ease((point.y - 230) / 220) * 65 * amount;

      point.applyMatrix4(inverse);

      positions.setXYZ(i, point.x, point.y, point.z);
    }

    foldSide(sheet, amount, -1);
  }

  // 11. RIGHT PAPER FOLDS TOWARDS LEFT

  function wrapRight(sheet, amount) {
    foldSide(sheet, amount, 1);
  }

  // 12. AUTOMATIC RIBBON FITTING

  function ribbonFit() {
    let min = Infinity;
    let max = -Infinity;

    const point = new THREE.Vector3();

    for (const sheet of sheets) {
      sheet.mesh.updateMatrixWorld(true);

      const pos = sheet.geometry.attributes.position;

      for (let i = 0; i < pos.count; i++) {
        point.set(pos.getX(i), pos.getY(i), pos.getZ(i));

        point.applyMatrix4(sheet.mesh.matrixWorld);

        if (Math.abs(point.y - NECK_Y) <= 22) {
          min = Math.min(min, point.x);

          max = Math.max(max, point.x);
        }
      }
    }

    return Number.isFinite(min)
      ? {
          center: 400 + (min + max) / 2,

          width: max - min + 8,
        }
      : {
          center: 400,

          width: 150,
        };
  }

  // 13. ANIMATION TIMELINE

  function update(time) {
    const firstArrival = progress(time, 0.2, 1.3);

    const secondArrival = progress(time, 0.9, 1.3);

    const firstPreparation = progress(time, 2.3, 1.2);

    const secondPreparation = progress(time, 2.7, 1.3);

    // Paper arrival

    arriveSheet(firstSheet, firstArrival, -1, firstPreparation);

    arriveSheet(secondSheet, secondArrival, 1, secondPreparation);

    // Reset geometry before applying folds

    prepareSheet(firstSheet, firstPreparation);

    prepareSheet(secondSheet, secondPreparation);

    // FIRST FOLD: 9.0 - 10.8 seconds

    const leftWrapping = progress(time, 9.0, 1.8);

    wrappingStarted = leftWrapping > 0;

    // Smooth depth transition without transparency

    const clippingTransition = ease(leftWrapping / 0.55);

    const clippingDepth = lerp(120, 0, clippingTransition);

    // Gradually allow paper to cover the stems

    backClip.constant = clippingDepth;

    frontClip.constant = -clippingDepth;

    // Smooth transition of front newspaper layer

    if (leftWrapping > 0) {
      wrapLeft(firstSheet, leftWrapping);

      wrapLeft(secondSheet, leftWrapping);
    }

    // SECOND FOLD: 10.8 - 12.6 seconds

    const rightWrapping = progress(time, 10.8, 1.8);

    if (rightWrapping > 0) {
      wrapRight(firstSheet, rightWrapping);

      wrapRight(secondSheet, rightWrapping);
    }

    // No separate neck gathering.
    // No additional design animation.
    // Paper remains stable after both folds.
  }

  // 14. RENDER THE ANIMATION

  function render(now) {
    const elapsed = (now - startTime) / 1000;

    update(Math.min(elapsed, FOLD_END));

    renderLayers();

    if (elapsed < FOLD_END) {
      animationFrame = requestAnimationFrame(render);
    } else {
      const callback = completion;

      completion = null;

      if (callback) {
        callback(ribbonFit());
      }
    }
  }

  // 15. START AND REPLAY

  function start(onComplete) {
    completion = onComplete;

    cancelAnimationFrame(animationFrame);

    wrappingStarted = false;

    backClip.constant = 120;
    frontClip.constant = -120;

    sheets.forEach((sheet) => {
      sheet.mesh.visible = false;

      prepareSheet(sheet, 0);
    });

    resize();

    // Precompile normal rendering shaders

    renderer.compile(scene, camera);

    // Precompile back clipping shaders

    sheets.forEach((sheet) => {
      sheet.mesh.visible = true;
      sheet.mesh.material.clippingPlanes = [backClip];
    });

    renderer.compile(scene, camera);

    // Precompile front clipping shaders

    sheets.forEach((sheet) => {
      sheet.mesh.material.clippingPlanes = [frontClip];
    });

    frontRenderer.compile(scene, camera);

    // Restore initial state

    sheets.forEach((sheet) => {
      sheet.mesh.material.clippingPlanes = [];
      sheet.mesh.visible = false;
    });

    wrappingStarted = false;

    renderer.clear();
    frontRenderer.clear();

    // Start animation after preparation

    startTime = performance.now();

    animationFrame = requestAnimationFrame(render);
  }

  // 16. HIDE PAPER

  function hide() {
    completion = null;

    cancelAnimationFrame(animationFrame);

    sheets.forEach((sheet) => {
      sheet.mesh.visible = false;
    });

    renderer.render(scene, camera);

    frontRenderer.clear();
  }

  // 17. RESPONSIVE OBSERVER

  const observer = new ResizeObserver(resize);

  observer.observe(container);

  // 18. PUBLIC CONTROLS

  return {
    start,
    hide,
  };
})();
