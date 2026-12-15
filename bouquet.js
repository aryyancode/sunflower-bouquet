// SVG layers
const layers = {};

[
    "shadow",
    "back-paper",
    "back-ribbon",
    "stems",
    "foliage",
    "eucalyptus",
    "dried-flowers",
    "daisies-back",
    "sunflower",
    "daisies-front",
    "front-paper",
    "paper-folds",
    "ribbon"
].forEach(id => {
    layers[id] = document.getElementById(id);
});


// 1. NEWSPAPER TEXTURE

const paperColor = gradient("paperColor", [
    ["0%", "#b58e5e"],
    ["25%", "#cba779"],
    ["65%", "#e5cba3"],
    ["100%", "#f0dbb8"]
]);

const paperFoldColor = gradient("paperFoldColor", [
    ["0%", "#8f6a42"],
    ["20%", "#b99467"],
    ["50%", "#e6cba4"],
    ["80%", "#d4b48a"],
    ["100%", "#a78052"]
]);

const paperInside = gradient("paperInside", [
    ["0%", "#795633"],
    ["45%", "#b08b5c"],
    ["100%", "#d7b98e"]
]);

const blackRibbon = gradient("blackRibbon", [
    ["0%", "#101012"],
    ["25%", "#29292d"],
    ["50%", "#48484d"],
    ["75%", "#242427"],
    ["100%", "#0c0c0e"]
]);

const newspaper = svg("pattern", {
    id: "newspaper",
    width: 190,
    height: 260,
    patternUnits: "userSpaceOnUse",
    patternTransform: "rotate(-12)"
}, defs);

svg("rect", {
    width: 190,
    height: 260,
    fill: "#dfc49d"
}, newspaper);

const newspaperTitle = svg("text", {
    x: 95,
    y: 20,
    "text-anchor": "middle",
    "font-family": "Georgia, serif",
    "font-size": 17,
    "font-weight": "bold",
    fill: "#66513a"
}, newspaper);

newspaperTitle.textContent = "THE BLOOM TIMES";

svg("path", {
    d: "M 8 26 H 182 M 8 30 H 182",
    stroke: "#80674a",
    "stroke-width": 0.7
}, newspaper);

const newspaperLines = [
    "Every flower blooms in its own time.",
    "A little sunshine for a lovely soul.",
    "Beautiful moments become memories.",
    "Where flowers bloom, hope grows.",
    "The beauty of ordinary little things.",
    "Somewhere between dreams and reality.",
    "A gentle reminder of brighter days.",
    "Happiness grows in unexpected places.",
    "May every day bring something lovely.",
    "The world is softer with you in it."
];

for (let column = 0; column < 2; column++) {
    for (let line = 0; line < 35; line++) {
        const text = svg("text", {
            x: 8 + column * 92,
            y: 42 + line * 6,
            "font-family": "Georgia, serif",
            "font-size": 4.6,
            textLength: 82,
            lengthAdjust: "spacingAndGlyphs",
            fill: "#68543d",
            opacity: 0.8
        }, newspaper);

        text.textContent =
            newspaperLines[(line + column * 3) % newspaperLines.length];
    }
}

svg("path", {
    d: "M 95 36 V 250",
    stroke: "#8c7353",
    "stroke-width": 0.5
}, newspaper);


// Helper for textured newspaper shapes
function createPaper(id, shape, parent, shading = paperColor) {
    const group = svg("g", { id }, parent);

    svg("path", {
        class: "paper-texture",
        d: shape,
        fill: "url(#newspaper)",
        stroke: "#b3946e",
        "stroke-width": 0.8
    }, group);

    svg("path", {
        class: "paper-shading",
        d: shape,
        fill: shading,
        opacity: 0.38
    }, group);

    return group;
}


// 2. SOFT SHADOW

const shadowFilter = svg("filter", {
    id: "softShadow",
    x: "-50%",
    y: "-100%",
    width: "200%",
    height: "300%"
}, defs);

svg("feGaussianBlur", {
    stdDeviation: 18
}, shadowFilter);

svg("ellipse", {
    id: "bouquet-shadow",
    cx: 400,
    cy: 825,
    rx: 160,
    ry: 17,
    fill: "#8c7456",
    opacity: 0.16,
    filter: "url(#softShadow)"
}, layers.shadow);


// 3. OPEN NEWSPAPER SHEETS

createPaper(
    "paper-back-left",
    `M 400 790
     C 310 670 150 510 85 345
     L 115 175
     L 325 65
     L 480 285
     L 400 790 Z`,
    layers["back-paper"]
);

createPaper(
    "paper-back-right",
    `M 400 790
     C 490 670 650 510 715 345
     L 685 175
     L 475 85
     L 320 285
     L 400 790 Z`,
    layers["back-paper"]
);

createPaper(
    "paper-back-middle",
    `M 400 800
     L 180 230
     L 350 180
     L 590 190
     L 620 260
     Z`,
    layers["back-paper"]
);


// 4. FLOWER STEMS

function createStem(x, y, width = 3) {
    return svg("path", {
        class: "stem",
        d: `
            M 400 725
            Q ${400 + (x - 400) * 0.45}
              ${y + 150}
              ${x} ${y}
        `,
        fill: "none",
        stroke: "#52663b",
        "stroke-width": width,
        "stroke-linecap": "round"
    }, layers.stems);
}

const stemPositions = [
    [395, 355, 7],
    [330, 210, 3],
    [375, 190, 3],
    [430, 205, 3],
    [480, 230, 3],
    [300, 415, 3],
    [355, 455, 3],
    [410, 485, 3],
    [460, 445, 3],
    [510, 420, 3],
    [535, 465, 3],
    [250, 320, 4],
    [530, 300, 4]
];

stemPositions.forEach(([x, y, width]) => {
    createStem(x, y, width);
});


// 5. DARK GREEN FOLIAGE

const foliageArrangement = [
    [345, 420, 1.65, -37],
    [445, 410, 1.35, 30],
    [320, 495, 1.15, -55],
    [470, 510, 1.10, 48],
    [380, 535, 0.75, -20],
    [420, 540, 0.70, 28]
];

foliageArrangement.forEach(([x, y, size, rotation]) => {
    const leaf = createLeaf(x, y, size, rotation);
    leaf.classList.add("foliage-piece");
    layers.foliage.appendChild(leaf);
});


// 6. EUCALYPTUS BRANCHES

const eucalyptusArrangement = [
    [365, 515, 1.20, -30],
    [440, 505, 1.15, 32],
    [365, 530, 0.78, -30],
    [435, 530, 0.75, 30]
];

eucalyptusArrangement.forEach(
    ([x, y, size, rotation]) => {

        const branch = createEucalyptus(
            x,
            y,
            size,
            rotation
        );

        branch.classList.add(
            "eucalyptus-piece"
        );

        layers.eucalyptus.appendChild(branch);
    }
);


// 7. DRIED FLOWER BRANCHES

const driedArrangement = [
    [335, 460, 1.45, -40],
    [305, 420, 1.05, -50],
    [460, 390, 1.35, 18],
    [510, 470, 1.15, 45],
    [380, 400, 1.15, -12]
];

driedArrangement.forEach(([x, y, size, rotation]) => {
    const branch = createDriedBranch(x, y, size, rotation);
    branch.classList.add("dried-piece");
    layers["dried-flowers"].appendChild(branch);
});


// 8. BACK DAISIES

const backDaisies = [
    [325, 225, 0.75, -12],
    [365, 195, 0.72, 20],
    [405, 180, 0.80, -10],
    [445, 205, 0.70, 15],
    [480, 225, 0.85, -20],
    [385, 245, 0.65, 30],
    [430, 250, 0.60, -15],
    [510, 285, 0.48, 20]
];

backDaisies.forEach(([x, y, size, rotation]) => {
    layers["daisies-back"].appendChild(
        createDaisy(x, y, size, rotation)
    );
});


// 9. MAIN SUNFLOWER

const mainSunflower = createSunflower(
    395,
    355,
    1.25,
    -8
);

mainSunflower.id = "main-sunflower";

layers.sunflower.appendChild(mainSunflower);


// 10. FRONT DAISIES

const frontDaisies = [
    [310, 410, 0.68, -15],
    [345, 440, 0.85, 20],
    [375, 470, 0.72, -25],
    [420, 490, 0.80, 10],
    [455, 465, 0.62, -10],
    [490, 430, 0.55, 20],
    [535, 455, 0.65, 15],
    [395, 525, 0.52, -25],
    [440, 530, 0.45, 10]
];

frontDaisies.forEach(([x, y, size, rotation]) => {
    layers["daisies-front"].appendChild(
        createDaisy(x, y, size, rotation)
    );
});


// 11. PAPER BELOW THE RIBBON

createPaper(
    "paper-bottom",
    `M 355 615
     C 340 670 315 755 300 810
     Q 350 825 375 815
     L 395 850
     L 435 815
     Q 470 835 510 805
     C 480 745 460 675 445 615
     Z`,
    layers["front-paper"],
    paperFoldColor
);


// 12. LEFT NEWSPAPER FOLD

const leftPaper = createPaper(
    "paper-left-fold",
    `M 100 345
     C 80 385 135 465 190 505
     C 255 555 330 600 400 655
     L 445 625
     C 350 535 280 460 205 395
     Q 140 345 100 345
     Z`,
    layers["front-paper"],
    paperFoldColor
);


// 13. RIGHT NEWSPAPER FOLD

const rightPaper = createPaper(
    "paper-right-fold",
    `M 700 345
     C 720 385 665 465 610 505
     C 545 555 470 600 400 655
     L 355 625
     C 450 535 520 460 595 395
     Q 660 345 700 345
     Z`,
    layers["front-paper"],
    paperFoldColor
);


// 14. CURLED PAPER EDGES

const paperCurlGradient = gradient("paperCurlGradient", [
    ["0%", "#795633"],
    ["25%", "#a78052"],
    ["50%", "#d7b98e"],
    ["75%", "#f0dbb8"],
    ["100%", "#b99467"]
]);

function createPaperCurl(id, shape) {
    const curl = svg("g", {
        id: id
    }, layers["paper-folds"]);

    // Newspaper texture
    svg("path", {
        d: shape,
        fill: "url(#newspaper)",
        stroke: "#b3946e",
        "stroke-width": 0.6
    }, curl);

    // Curved surface shading
    svg("path", {
        d: shape,
        fill: paperCurlGradient,
        opacity: 0.48
    }, curl);

    return curl;
}

// Left curled edge
createPaperCurl(
    "left-paper-curl",
    `M 100 345
     C 65 360 85 420 130 435
     Q 160 435 185 405
     C 145 390 120 365 100 345
     Z`
);

// Right curled edge
createPaperCurl(
    "right-paper-curl",
    `M 700 345
     C 735 360 715 420 670 435
     Q 640 435 615 405
     C 655 390 680 365 700 345
     Z`
);


// 15. LOWER PAPER CREASES

const creases = [
    "M 170 435 Q 260 555 385 640",
    "M 220 490 Q 315 580 395 645",
    "M 630 435 Q 540 555 415 640",
    "M 580 490 Q 485 580 405 645",
    "M 375 660 Q 350 735 340 800",
    "M 420 660 Q 450 740 475 800"
];

creases.forEach((shape, index) => {
    svg("path", {
        class: "paper-crease",
        d: shape,
        fill: "none",
        stroke: index % 2 === 0
            ? "#8d6b46"
            : "#f5e2c3",
        "stroke-width": 2,
        "stroke-linecap": "round",
        opacity: 0.35
    }, layers["paper-folds"]);
});


// 16. RIBBON BEHIND THE BOUQUET

svg("path", {
    id: "ribbon-behind",
    d: `
        M 345 625
        C 325 595 475 595 455 625
        L 455 650
        Q 400 630 345 650
        Z
    `,
    fill: blackRibbon
}, layers["back-ribbon"]);


// 17. RIBBON BAND

svg("path", {
    id: "ribbon-band",
    d: `
        M 350 625
        Q 400 640 450 625
        L 455 650
        Q 400 665 345 650
        Z
    `,
    fill: blackRibbon
}, layers.ribbon);


// 18. LONG RIBBON TAILS

svg("path", {
    id: "ribbon-tail-left",
    d: `
        M 390 640
        C 365 680 345 735 315 780
        Q 290 815 295 850
        L 320 835
        L 340 850
        C 325 805 375 745 405 650
        Z
    `,
    fill: blackRibbon
}, layers.ribbon);

svg("path", {
    id: "ribbon-tail-right",
    d: `
        M 410 640
        C 460 690 445 755 485 805
        L 510 850
        L 480 840
        L 465 860
        C 455 805 420 755 395 650
        Z
    `,
    fill: blackRibbon
}, layers.ribbon);


// 19. BLACK SATIN BOW

svg("path", {
    id: "bow-left",
    d: `
        M 400 640
        C 365 595 285 575 285 620
        C 280 660 350 675 400 640
        Z
    `,
    fill: blackRibbon,
    stroke: "#171719",
    "stroke-width": 1
}, layers.ribbon);

svg("path", {
    id: "bow-right",
    d: `
        M 400 640
        C 435 595 515 575 515 620
        C 520 660 450 675 400 640
        Z
    `,
    fill: blackRibbon,
    stroke: "#171719",
    "stroke-width": 1
}, layers.ribbon);


// Ribbon highlights
svg("path", {
    class: "ribbon-highlight",
    d: "M 390 635 Q 320 595 300 615",
    fill: "none",
    stroke: "#77777c",
    "stroke-width": 2,
    opacity: 0.35
}, layers.ribbon);

svg("path", {
    class: "ribbon-highlight",
    d: "M 410 635 Q 480 595 500 615",
    fill: "none",
    stroke: "#77777c",
    "stroke-width": 2,
    opacity: 0.35
}, layers.ribbon);


// Central ribbon knot
svg("rect", {
    id: "ribbon-knot",
    x: 385,
    y: 623,
    width: 30,
    height: 35,
    rx: 8,
    fill: blackRibbon,
    stroke: "#171719",
    "stroke-width": 1
}, layers.ribbon);