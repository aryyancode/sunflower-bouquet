const Paper3D = (() => {

    const WIDTH = 800;
    const HEIGHT = 900;

    const backContainer = document.getElementById("paper3d-back");
    const frontContainer = document.getElementById("paper3d-front");

    const clock = new THREE.Clock();

    let running = false;
    let animationStart = 0;

    // 1. CREATE NEWSPAPER TEXTURE

    function createNewspaperTexture() {

        const canvas = document.createElement("canvas");

        canvas.width = 1024;
        canvas.height = 1536;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#dfc49d";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Natural paper colour variations
        const shading = ctx.createLinearGradient(
            0, 0, 1024, 1536
        );

        shading.addColorStop(0, "#f0dbb8");
        shading.addColorStop(0.5, "#dfc49d");
        shading.addColorStop(1, "#c6a276");

        ctx.fillStyle = shading;
        ctx.fillRect(0, 0, 1024, 1536);

        // Fine paper grain
        for (let i = 0; i < 45000; i++) {

            const x = Math.random() * 1024;
            const y = Math.random() * 1536;

            ctx.fillStyle = Math.random() > 0.5
                ? "rgba(80,50,20,0.045)"
                : "rgba(255,255,255,0.08)";

            ctx.fillRect(x, y, 2, 2);
        }

        const sentences = [
            "Every flower blooms in its own time.",
            "A little sunshine for a lovely soul.",
            "Beautiful moments become memories.",
            "Where flowers bloom, hope grows.",
            "The beauty of ordinary little things.",
            "Happiness grows in unexpected places.",
            "The world is softer with you in it."
        ];

        // Repeating newspaper print
        for (let row = 0; row < 4; row++) {

            const top = row * 384;

            ctx.fillStyle = "#66513a";
            ctx.textAlign = "center";
            ctx.font = "bold 43px Georgia";

            ctx.fillText(
                "THE BLOOM TIMES",
                512,
                top + 58
            );

            ctx.strokeStyle = "#80674a";
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(30, top + 72);
            ctx.lineTo(994, top + 72);
            ctx.stroke();

            ctx.textAlign = "left";
            ctx.font = "15px Georgia";

            for (let col = 0; col < 4; col++) {

                const x = 30 + col * 246;

                for (let line = 0; line < 16; line++) {

                    const sentence =
                        sentences[(line + col + row) % sentences.length];

                    ctx.fillText(
                        sentence,
                        x,
                        top + 100 + line * 17,
                        220
                    );
                }
            }
        }

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;

        return texture;
    }

    const newspaperTexture = createNewspaperTexture();


    // 2. CREATE TRANSPARENT 3D SCENES

    function createScene(container) {

        const scene = new THREE.Scene();

        const camera = new THREE.OrthographicCamera(
            -WIDTH / 2,
            WIDTH / 2,
            HEIGHT / 2,
            -HEIGHT / 2,
            0.1,
            3000
        );

        camera.position.set(0, 0, 1200);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        container.appendChild(renderer.domElement);

        // Soft ambient lighting
        scene.add(
            new THREE.AmbientLight(0xffffff, 1.5)
        );

        // Main light
        const mainLight = new THREE.DirectionalLight(
            0xfff3df,
            2.1
        );

        mainLight.position.set(-300, 500, 700);
        scene.add(mainLight);

        // Secondary light
        const fillLight = new THREE.DirectionalLight(
            0xffffff,
            0.65
        );

        fillLight.position.set(400, -200, 300);
        scene.add(fillLight);

        function resize() {

            const width = container.clientWidth;
            const height = container.clientHeight;

            if (!width || !height) return;

            const scale = Math.min(
                width / WIDTH,
                height / HEIGHT
            );

            camera.left = -width / (2 * scale);
            camera.right = width / (2 * scale);

            camera.top = height / (2 * scale);
            camera.bottom = -height / (2 * scale);

            camera.updateProjectionMatrix();

            renderer.setSize(width, height, false);
        }

        resize();

        new ResizeObserver(resize).observe(container);

        return {
            scene,
            camera,
            renderer
        };
    }

    const back = createScene(backContainer);
    const front = createScene(frontContainer);


    // 3. PAPER MATERIAL

    const paperMaterial = new THREE.MeshStandardMaterial({

        map: newspaperTexture,

        color: 0xffffff,

        roughness: 0.95,

        metalness: 0,

        side: THREE.DoubleSide,

        transparent: true,

        opacity: 1

    });


    // 4. COORDINATE HELPERS

    function point(x, y, z = 0) {

        return new THREE.Vector3(
            x - WIDTH / 2,
            HEIGHT / 2 - y,
            z
        );
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function clamp(value) {
        return Math.max(0, Math.min(1, value));
    }

    function ease(value) {

        const t = clamp(value);

        return t * t * (3 - 2 * t);
    }


    // 5. CREATE DEFORMABLE PAPER MESH

    function createPaperMesh(scene, columns = 48, rows = 64) {

        const geometry = new THREE.PlaneGeometry(
            1,
            1,
            columns,
            rows
        );

        const material = paperMaterial.clone();

        const mesh = new THREE.Mesh(
            geometry,
            material
        );

        mesh.frustumCulled = false;

        scene.add(mesh);

        return {
            mesh,
            geometry,
            columns,
            rows
        };
    }

    const backPaper = createPaperMesh(back.scene);

    const leftPaper = createPaperMesh(front.scene);

    const rightPaper = createPaperMesh(front.scene);

    const bottomPaper = createPaperMesh(front.scene);


    // 6. UPDATE MESH VERTICES

    function updateMesh(paper, surface) {

        const positions =
            paper.geometry.attributes.position;

        let index = 0;

        for (let row = 0; row <= paper.rows; row++) {

            const v = row / paper.rows;

            for (let col = 0; col <= paper.columns; col++) {

                const u = col / paper.columns;

                const p = surface(u, v);

                positions.setXYZ(
                    index,
                    p.x,
                    p.y,
                    p.z
                );

                index++;
            }
        }

        positions.needsUpdate = true;

        paper.geometry.computeVertexNormals();
    }


    // 7. BACK NEWSPAPER SHEET

    function updateBackPaper(progress, arrival) {

        updateMesh(backPaper, (u, v) => {

            const topWidth = lerp(420, 290, progress);

            const bottomWidth = lerp(310, 100, progress);

            const width = lerp(topWidth, bottomWidth, v);

            const x = 400 + (u - 0.5) * width * 2;

            const topY =
                85 + Math.abs(u - 0.5) * 190;

            const y = lerp(topY, 830, v);

            const curvature =
                Math.sin(u * Math.PI) * 24 * progress;

            return point(
                x,
                y + (1 - arrival) * 220,
                -curvature
            );
        });

        backPaper.mesh.material.opacity = arrival;
    }


    // 8. LEFT AND RIGHT 3D PAPER FOLDS

    function updateSidePaper(paper, side, progress) {

        const p = ease(progress);

        updateMesh(paper, (u, v) => {

            // Width decreases towards the gathered base
            const sheetWidth = lerp(290, 100, v);

            const hingeX =
                400 + side * lerp(230, 38, v);

            const hingeY = lerp(280, 680, v);

            // Progressive bending across the paper
            const angle =
                p * Math.PI * 1.25 * u;

            const radius =
                sheetWidth / (Math.PI * 1.25);

            let offsetX;
            let depth;

            if (p < 0.001) {

                offsetX = sheetWidth * u;
                depth = 0;

            } else {

                offsetX =
                    radius * Math.sin(angle) / p;

                depth =
                    radius * (1 - Math.cos(angle)) / p;
            }

            const x =
                hingeX +
                side * offsetX -
                side * p * u * sheetWidth * 0.75;

            const y =
                hingeY +
                Math.sin(u * Math.PI) * 28 -
                p * u * 45;

            const z =
                depth +
                Math.sin(v * Math.PI) * 15 * p;

            return point(x, y, z);
        });

        paper.mesh.material.opacity = 1;
    }


    // 9. GATHER THE BOTTOM PAPER

    function updateBottomPaper(progress) {

        const p = ease(progress);

        updateMesh(bottomPaper, (u, v) => {

            const angle = (u - 0.5) * Math.PI;

            const radius = lerp(
                110,
                lerp(54, 108, v),
                p
            );

            const x =
                400 + Math.sin(angle) * radius;

            const y =
                lerp(615, 830, v) +
                Math.sin(u * 22) * 7 * v;

            const z =
                Math.cos(angle) * 55 * p +
                Math.sin(u * 35) * 5 * p;

            return point(x, y, z);
        });

        bottomPaper.mesh.material.opacity = p;
    }


    // 10. INITIAL STATE

    backPaper.mesh.visible = false;

    leftPaper.mesh.visible = false;

    rightPaper.mesh.visible = false;

    bottomPaper.mesh.visible = false;


    // 11. ANIMATION TIMELINE

    function render() {

        requestAnimationFrame(render);

        if (running) {

            const elapsed =
                clock.getElapsedTime() - animationStart;

            // Newspaper arrival
            const arrival = ease(
                (elapsed - 0.5) / 1.8
            );

            // Left side folding
            const leftProgress = clamp(
                (elapsed - 7.2) / 2.4
            );

            // Right side folding
            const rightProgress = clamp(
                (elapsed - 8.5) / 2.4
            );

            // Bottom gathering
            const bottomProgress = clamp(
                (elapsed - 9.3) / 1.8
            );

            const gathering = ease(
                (elapsed - 7.2) / 3.9
            );

            backPaper.mesh.visible = elapsed >= 0.5;

            leftPaper.mesh.visible = elapsed >= 7.2;

            rightPaper.mesh.visible = elapsed >= 8.5;

            bottomPaper.mesh.visible = elapsed >= 9.3;

            updateBackPaper(gathering, arrival);

            if (leftPaper.mesh.visible) {
                updateSidePaper(
                    leftPaper,
                    -1,
                    leftProgress
                );
            }

            if (rightPaper.mesh.visible) {
                updateSidePaper(
                    rightPaper,
                    1,
                    rightProgress
                );
            }

            if (bottomPaper.mesh.visible) {
                updateBottomPaper(bottomProgress);
            }

            if (elapsed >= 11.2) {
                running = false;
            }
        }

        back.renderer.render(
            back.scene,
            back.camera
        );

        front.renderer.render(
            front.scene,
            front.camera
        );
    }

    render();


    // 12. PUBLIC CONTROLS

    function start() {

        animationStart = clock.getElapsedTime();

        running = true;
    }

    function hide() {

        running = false;

        backPaper.mesh.visible = false;
        leftPaper.mesh.visible = false;
        rightPaper.mesh.visible = false;
        bottomPaper.mesh.visible = false;
    }

    return {
        start,
        hide
    };

})();