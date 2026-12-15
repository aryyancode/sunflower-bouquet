// SVG element helper
function svg(tag, attributes = {}, parent = null) {
    const element = document.createElementNS(
        "http://www.w3.org/2000/svg", tag
    );

    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });

    if (parent) parent.appendChild(element);

    return element;
}

const defs = document.getElementById("definitions");

// Gradient helper
function gradient(id, colors, radial = false) {
    const g = svg(
        radial ? "radialGradient" : "linearGradient",
        radial
            ? { id, cx: "40%", cy: "35%", r: "70%" }
            : { id, x1: "0%", y1: "100%", x2: "30%", y2: "0%" },
        defs
    );

    colors.forEach(([offset, color]) => {
        svg("stop", {
            offset,
            "stop-color": color
        }, g);
    });

    return `url(#${id})`;
}

// Flower and leaf colours
const sunflowerGold = gradient("sunflowerGold", [
    ["0%", "#b87512"],
    ["25%", "#e4a322"],
    ["65%", "#f8c744"],
    ["100%", "#ffdc73"]
]);

const sunflowerLight = gradient("sunflowerLight", [
    ["0%", "#cf8c15"],
    ["40%", "#f3b82e"],
    ["100%", "#ffe184"]
]);

const sunflowerCentre = gradient("sunflowerCentre", [
    ["0%", "#302019"],
    ["55%", "#513023"],
    ["85%", "#75462b"],
    ["100%", "#392419"]
], true);

const daisyWhite = gradient("daisyWhite", [
    ["0%", "#d5d8c5"],
    ["35%", "#f0efe4"],
    ["100%", "#fffef8"]
]);

const daisyYellow = gradient("daisyYellow", [
    ["0%", "#ffe16b"],
    ["65%", "#e7b52f"],
    ["100%", "#b58a21"]
], true);

const greenLeaf = gradient("greenLeaf", [
    ["0%", "#263d25"],
    ["45%", "#46633b"],
    ["100%", "#84965b"]
]);

const eucalyptusGreen = gradient("eucalyptusGreen", [
    ["0%", "#50685c"],
    ["50%", "#82978a"],
    ["100%", "#b0bca9"]
]);


// 1. MAIN SUNFLOWER
function createSunflower(x, y, size = 1, rotation = 0) {
    const flower = svg("g", {
        transform: `translate(${x} ${y}) rotate(${rotation}) scale(${size})`
    });

    const bloom = svg("g", {
        class: "bloom"
    }, flower);

    // Outer and inner petal layers
    for (let layer = 0; layer < 2; layer++) {
        const count = layer === 0 ? 22 : 18;

        for (let i = 0; i < count; i++) {
            const angle =
                i * 360 / count +
                layer * 9 +
                Math.sin(i * 2.7) * 5;

            const length =
                (layer === 0 ? 116 : 98) +
                Math.sin(i * 3.8) * 9;

            const width =
                19 + Math.sin(i * 2.1) * 4;

            const petal = svg("g", {
                transform: `rotate(${angle})`
            }, bloom);

            svg("path", {
                d: `
                    M -8 -35
                    C -${width} -52
                      -${width + 7} -${length * 0.75}
                      -9 -${length - 8}
                    Q -2 -${length + 9}
                       7 -${length}
                    C ${width + 5} -${length * 0.8}
                      ${width} -55
                      8 -35
                    Q 0 -29 -8 -35 Z
                `,
                fill: layer === 0
                    ? sunflowerGold
                    : sunflowerLight,
                stroke: "#d69b27",
                "stroke-width": 0.5
            }, petal);

            // Natural petal ridges
            for (let j = -1; j <= 1; j++) {
                svg("path", {
                    d: `
                        M ${j * 5} -40
                        Q ${j * 12 - 4} -${length * 0.65}
                          ${j * 4} -${length - 10}
                    `,
                    fill: "none",
                    stroke: j === 0
                        ? "#fff0a1"
                        : "#b97b16",
                    "stroke-width": 1.1,
                    opacity: 0.3
                }, petal);
            }
        }
    }

    // Dark sunflower centre
    svg("circle", {
        r: 51,
        fill: "#704326"
    }, bloom);

    svg("circle", {
        r: 47,
        fill: sunflowerCentre
    }, bloom);

    // Natural spiral seed pattern
    const seedCount = 430;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < seedCount; i++) {
        const radius = 46 * Math.sqrt(i / seedCount);
        const angle = i * goldenAngle;

        const sx = Math.cos(angle) * radius;
        const sy = Math.sin(angle) * radius;

        svg("ellipse", {
            cx: sx,
            cy: sy,
            rx: 1.15,
            ry: 1.9,
            fill: [
                "#40271d",
                "#805031",
                "#573322",
                "#a06b42",
                "#2c201a"
            ][i % 5],
            transform: `
                rotate(${angle * 180 / Math.PI} ${sx} ${sy})
            `,
            opacity: 0.9
        }, bloom);
    }

    return flower;
}


// 2. WHITE DAISIES
function createDaisy(x, y, size = 1, rotation = 0) {
    const flower = svg("g", {
        transform: `translate(${x} ${y}) rotate(${rotation}) scale(${size})`
    });

    const bloom = svg("g", {
        class: "bloom"
    }, flower);

    const count = 13;

    for (let i = 0; i < count; i++) {
        const angle =
            i * 360 / count +
            Math.sin(i * 3.2) * 5;

        const length = 29 + Math.sin(i * 2.7) * 4;

        svg("path", {
            d: `
                M -3 -5
                C -8 -13 -8 -${length - 5}
                  -3 -${length}
                Q 1 -${length + 3}
                  5 -${length - 1}
                C 10 -${length - 8}
                  7 -12
                  3 -5 Z
            `,
            fill: daisyWhite,
            stroke: "#e4e3d8",
            "stroke-width": 0.45,
            transform: `rotate(${angle})`
        }, bloom);
    }

    svg("circle", {
        r: 10,
        fill: daisyYellow
    }, bloom);

    // Small pollen details
    for (let i = 0; i < 38; i++) {
        const angle = i * 2.39996;
        const radius = 8.5 * Math.sqrt(i / 38);

        svg("circle", {
            cx: Math.cos(angle) * radius,
            cy: Math.sin(angle) * radius,
            r: 0.65,
            fill: i % 2 === 0
                ? "#f9d95d"
                : "#bc8e24",
            opacity: 0.8
        }, bloom);
    }

    return flower;
}


// 3. LONG GREEN LEAVES
function createLeaf(x, y, size = 1, rotation = 0) {
    const leaf = svg("g", {
        transform: `translate(${x} ${y}) rotate(${rotation}) scale(${size})`
    });

    svg("path", {
        d: `
            M 0 0
            C -35 -28 -48 -75 -25 -112
            Q -10 -140 5 -170
            C 15 -135 45 -100 35 -65
            Q 25 -20 0 0 Z
        `,
        fill: greenLeaf
    }, leaf);

    // Folded leaf surface
    svg("path", {
        d: `
            M 0 0
            Q 13 -80 5 -170
            C 15 -135 45 -100 35 -65
            Q 25 -20 0 0 Z
        `,
        fill: "#263e28",
        opacity: 0.28
    }, leaf);

    // Central vein
    svg("path", {
        d: "M 0 0 Q 14 -80 5 -164",
        fill: "none",
        stroke: "#a3ad77",
        "stroke-width": 1.4,
        opacity: 0.65
    }, leaf);

    // Side veins
    for (let i = 0; i < 8; i++) {
        const py = -20 - i * 15;
        const width = Math.sin((i + 1) * Math.PI / 9) * 29;

        svg("path", {
            d: `
                M 8 ${py}
                Q -10 ${py - 8} ${-width} ${py - 20}
                M 8 ${py}
                Q 22 ${py - 8} ${width + 5} ${py - 20}
            `,
            fill: "none",
            stroke: "#b5c194",
            "stroke-width": 0.7,
            opacity: 0.3
        }, leaf);
    }

    return leaf;
}


// 4. EUCALYPTUS BRANCHES
function createEucalyptus(x, y, size = 1, rotation = 0) {
    const branch = svg("g", {
        transform: `translate(${x} ${y}) rotate(${rotation}) scale(${size})`
    });

    svg("path", {
        d: "M 0 0 Q -12 -100 4 -215",
        fill: "none",
        stroke: "#78846a",
        "stroke-width": 2.5,
        "stroke-linecap": "round"
    }, branch);

    for (let i = 0; i < 7; i++) {
        const py = -22 - i * 27;
        const scale = 1 - i * 0.065;

        [-1, 1].forEach(side => {
            const leaf = svg("g", {
                transform: `
                    translate(${side * 5 - 3} ${py})
                    rotate(${side * 48})
                    scale(${scale})
                `
            }, branch);

            svg("path", {
                d: `
                    M 0 0
                    C -22 -4 -31 -28 -13 -38
                    C 7 -49 29 -29 23 -12
                    Q 17 3 0 0 Z
                `,
                fill: eucalyptusGreen,
                stroke: "#728578",
                "stroke-width": 0.5
            }, leaf);

            svg("path", {
                d: "M 0 0 Q -2 -19 -5 -35",
                fill: "none",
                stroke: "#bac5b5",
                "stroke-width": 0.8,
                opacity: 0.5
            }, leaf);
        });
    }

    return branch;
}


// 5. DELICATE DRIED FLOWER BRANCHES
function createDriedBranch(x, y, size = 1, rotation = 0) {
    const branch = svg("g", {
        transform: `translate(${x} ${y}) rotate(${rotation}) scale(${size})`
    });

    svg("path", {
        d: "M 0 0 Q -15 -120 5 -240",
        fill: "none",
        stroke: "#777d5d",
        "stroke-width": 1.6
    }, branch);

    for (let i = 0; i < 13; i++) {
        const py = -35 - i * 15;
        const side = i % 2 === 0 ? -1 : 1;
        const px = side * (32 - i * 1.4);

        svg("path", {
            d: `M -4 ${py + 20} Q ${px * 0.5} ${py} ${px} ${py - 20}`,
            fill: "none",
            stroke: "#8c9072",
            "stroke-width": 0.9
        }, branch);

        for (let j = 0; j < 6; j++) {
            const bx = px + Math.sin(j * 3.7 + i) * 7;
            const by = py - 20 + j * 3;

            svg("ellipse", {
                cx: bx,
                cy: by,
                rx: 1.5,
                ry: 3.6,
                fill: [
                    "#a4a38a",
                    "#c2bea4",
                    "#d9d3bb",
                    "#777d62"
                ][(i + j) % 4],
                transform: `rotate(${side * 35} ${bx} ${by})`
            }, branch);
        }
    }

    return branch;
}