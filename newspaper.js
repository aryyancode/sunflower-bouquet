const VintageNewspaper = (() => {

    const WIDTH = 1600;
    const HEIGHT = 2000;

    // Seeded randomness
    function randomGenerator(seed) {
        return function () {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        };
    }

    const articles = [
        `There is a quiet beauty in the ordinary moments of life.
        The morning light falls gently upon the garden, where
        flowers awaken beneath the warmth of the golden sun.
        Nature reminds us that wonderful things often grow slowly,
        without hurry and without noise.`,

        `Among the familiar paths of the countryside, one may
        discover the simple pleasures of a peaceful afternoon.
        The fragrance of wildflowers drifts through the open
        windows, carrying with it memories of distant summers.`,

        `The season brings with it a renewed appreciation for
        the little things. Fresh blossoms, handwritten letters
        and the company of dear friends remain among the
        finest treasures that life has to offer.`,

        `It is often said that flowers possess a language of
        their own. Each delicate petal carries a sentiment
        that words cannot always express. A modest bouquet
        may speak of affection, gratitude and remembrance.`,

        `As the days grow warmer, the gardens become filled
        with colour and gentle movement. Golden flowers turn
        towards the sunlight while the soft evening breeze
        passes quietly through the surrounding trees.`,

        `In a world that is forever changing, certain things
        remain wonderfully familiar. A favourite book, a
        thoughtful letter and a flower carefully preserved
        between its pages may hold a lifetime of memories.`
    ];

    const headlines = [
        "The Language of Flowers",
        "Notes from the Countryside",
        "A Season of Golden Days",
        "The Gentle Art of Living",
        "Letters from the Garden",
        "Among the Wildflowers",
        "An Afternoon in June",
        "The Beauty of Small Things",
        "Memories of Summer",
        "From Our Correspondent",
        "The Morning Chronicle",
        "A Moment of Quiet"
    ];


    // 1. CREATE THE CANVAS

    function create(seed = 1898) {

        const random = randomGenerator(seed);

        const canvas = document.createElement("canvas");

        canvas.width = WIDTH;
        canvas.height = HEIGHT;

        const ctx = canvas.getContext("2d");

        const range = (min, max) =>
            min + random() * (max - min);

        const choose = array =>
            array[Math.floor(random() * array.length)];


        // 2. AGED BROWN PAPER

        ctx.fillStyle = "#d2b184";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        const base = ctx.createLinearGradient(
            0, 0, WIDTH, HEIGHT
        );

        base.addColorStop(0, "#e4cba3");
        base.addColorStop(0.25, "#d7b98e");
        base.addColorStop(0.65, "#e0c398");
        base.addColorStop(1, "#c6a174");

        ctx.fillStyle = base;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);


        // 3. NATURAL AGEING MARKS

        for (let i = 0; i < 65; i++) {

            const x = range(0, WIDTH);
            const y = range(0, HEIGHT);
            const radius = range(50, 350);

            const stain = ctx.createRadialGradient(
                x, y, 0,
                x, y, radius
            );

            stain.addColorStop(
                0,
                `rgba(115, 75, 32, ${range(0.015, 0.08)})`
            );

            stain.addColorStop(
                1,
                "rgba(115, 75, 32, 0)"
            );

            ctx.fillStyle = stain;

            ctx.fillRect(
                x - radius,
                y - radius,
                radius * 2,
                radius * 2
            );
        }


        // 4. FINE PAPER GRAIN

        const image = ctx.getImageData(
            0, 0, WIDTH, HEIGHT
        );

        const pixels = image.data;

        for (let i = 0; i < pixels.length; i += 4) {

            const noise = range(-10, 10);

            pixels[i] += noise;
            pixels[i + 1] += noise;
            pixels[i + 2] += noise;
        }

        ctx.putImageData(image, 0, 0);


        // 5. PRINTING HELPERS

        function ink() {

            return `rgba(57, 40, 25, ${range(0.62, 0.88)})`;
        }

        function rule(x1, y1, x2, y2, width = 1) {

            ctx.beginPath();

            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);

            ctx.strokeStyle = "#796044";
            ctx.lineWidth = width;

            ctx.stroke();
        }

        function text(
            value,
            x,
            y,
            size,
            bold = false,
            italic = false,
            align = "left"
        ) {

            ctx.font =
                `${italic ? "italic " : ""}` +
                `${bold ? "bold " : ""}` +
                `${size}px Georgia, serif`;

            ctx.fillStyle = ink();
            ctx.textAlign = align;

            ctx.fillText(value, x, y);
        }


        // 6. NATURAL PARAGRAPH WRAPPING

        function paragraph(
            content,
            x,
            y,
            width,
            maxHeight,
            fontSize = 17
        ) {

            ctx.save();

            ctx.beginPath();
            ctx.rect(x, y, width, maxHeight);
            ctx.clip();

            ctx.font = `${fontSize}px Georgia, serif`;
            ctx.textAlign = "left";

            const lineHeight = fontSize * 1.3;

            const words = content
                .replace(/\s+/g, " ")
                .trim()
                .split(" ");

            let line = "";
            let currentY = y + fontSize;

            words.forEach(word => {

                const testLine = line + word + " ";

                if (
                    ctx.measureText(testLine).width > width &&
                    line !== ""
                ) {

                    if (currentY < y + maxHeight) {

                        ctx.fillStyle = ink();

                        ctx.fillText(
                            line.trim(),
                            x,
                            currentY
                        );
                    }

                    line = word + " ";
                    currentY += lineHeight;

                } else {

                    line = testLine;
                }
            });

            if (currentY < y + maxHeight) {

                ctx.fillStyle = ink();

                ctx.fillText(
                    line.trim(),
                    x,
                    currentY
                );
            }

            ctx.restore();

            return currentY + lineHeight;
        }


        // 7. VINTAGE NEWSPAPER MASTHEAD

        const margin = 65;

        text(
            "ESTABLISHED 1878",
            margin,
            48,
            19,
            true
        );

        text(
            "PRICE — TWO PENCE",
            WIDTH - margin,
            48,
            19,
            true,
            false,
            "right"
        );

        rule(margin, 65, WIDTH - margin, 65, 2);

        text(
            "THE BLOOM TIMES",
            WIDTH / 2,
            165,
            112,
            true,
            false,
            "center"
        );

        text(
            "A JOURNAL OF NATURE, CULTURE & EVERYDAY LIFE",
            WIDTH / 2,
            211,
            23,
            false,
            false,
            "center"
        );

        rule(margin, 232, WIDTH - margin, 232, 4);
        rule(margin, 242, WIDTH - margin, 242, 1);

        text(
            "VOL. XXIV — No. 186",
            margin,
            278,
            20
        );

        text(
            "SATURDAY, JUNE 18, 1898",
            WIDTH / 2,
            278,
            22,
            true,
            false,
            "center"
        );

        text(
            "EVENING EDITION",
            WIDTH - margin,
            278,
            20,
            false,
            false,
            "right"
        );

        rule(margin, 296, WIDTH - margin, 296, 2);


        // 8. MAIN EDITORIAL HEADLINE

        text(
            seed % 2 === 0
                ? "The Golden Days of Summer"
                : "A Celebration of Nature",
            WIDTH / 2,
            366,
            64,
            true,
            false,
            "center"
        );

        text(
            "Thoughts upon the beauty and quiet pleasures of the season",
            WIDTH / 2,
            410,
            25,
            false,
            true,
            "center"
        );

        rule(240, 435, WIDTH - 240, 435);


        // 9. BOTANICAL ENGRAVING

        function botanical(x, y, width, height) {

            ctx.save();

            ctx.translate(x, y);
            ctx.scale(width / 200, height / 260);

            ctx.strokeStyle = "rgba(66, 47, 29, 0.8)";
            ctx.lineWidth = 1.5;

            // Stem
            ctx.beginPath();
            ctx.moveTo(100, 245);
            ctx.bezierCurveTo(
                80, 180,
                125, 110,
                100, 55
            );
            ctx.stroke();

            // Engraved leaves
            for (let i = 0; i < 7; i++) {

                const py = 220 - i * 23;
                const side = i % 2 === 0 ? -1 : 1;

                ctx.beginPath();
                ctx.moveTo(100, py);

                ctx.quadraticCurveTo(
                    100 + side * 65,
                    py - 65,
                    100 + side * 65,
                    py - 35
                );

                ctx.quadraticCurveTo(
                    100 + side * 35,
                    py + 5,
                    100,
                    py
                );

                ctx.stroke();

                for (let j = 1; j < 7; j++) {

                    ctx.beginPath();

                    ctx.moveTo(
                        100 + side * j * 8,
                        py - j * 5
                    );

                    ctx.lineTo(
                        100 + side * j * 9,
                        py - j * 5 - 13
                    );

                    ctx.stroke();
                }
            }

            // Engraved flower petals
            for (let i = 0; i < 18; i++) {

                ctx.save();

                ctx.translate(100, 55);
                ctx.rotate(i * Math.PI / 9);

                ctx.beginPath();
                ctx.ellipse(
                    0, -30,
                    9, 25,
                    0, 0, Math.PI * 2
                );

                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(0, -10);
                ctx.lineTo(0, -50);
                ctx.stroke();

                ctx.restore();
            }

            ctx.beginPath();
            ctx.arc(100, 55, 17, 0, Math.PI * 2);
            ctx.stroke();

            // Seed engraving
            for (let i = 0; i < 90; i++) {

                const angle = range(0, Math.PI * 2);
                const radius = Math.sqrt(random()) * 15;

                ctx.fillStyle = "#796044";

                ctx.fillRect(
                    100 + Math.cos(angle) * radius,
                    55 + Math.sin(angle) * radius,
                    1.5,
                    1.5
                );
            }

            ctx.restore();
        }


        // 10. ASYMMETRIC EDITORIAL COLUMNS

        const columnWidths = seed % 2 === 0
            ? [340, 410, 300, 330]
            : [310, 360, 420, 290];

        const gutter = 30;

        let columnX = margin;

        columnWidths.forEach((width, column) => {

            let y = 470;

            let articleIndex = 0;

            while (y < HEIGHT - 100) {

                const headline = choose(headlines);

                const headlineSize = range(23, 31);

                // Different headline sizes
                ctx.save();

                ctx.font =
                    `bold ${headlineSize}px Georgia`;

                ctx.textAlign = "left";
                ctx.fillStyle = ink();

                ctx.fillText(
                    headline,
                    columnX,
                    y + headlineSize,
                    width
                );

                ctx.restore();

                y += headlineSize + 18;

                if (random() > 0.45) {

                    text(
                        "From our special correspondent",
                        columnX,
                        y,
                        13,
                        false,
                        true
                    );

                    y += 22;
                }

                // Illustration in selected columns only
                if (
                    column === seed % 4 &&
                    articleIndex === 1
                ) {

                    rule(
                        columnX,
                        y,
                        columnX + width,
                        y
                    );

                    botanical(
                        columnX + width * 0.2,
                        y + 15,
                        width * 0.6,
                        240
                    );

                    y += 275;

                    text(
                        "Fig. I — Helianthus annuus",
                        columnX + width / 2,
                        y,
                        15,
                        false,
                        true,
                        "center"
                    );

                    y += 30;
                }

                const paragraphCount =
                    Math.floor(range(2, 5));

                for (
                    let p = 0;
                    p < paragraphCount;
                    p++
                ) {

                    const content = choose(articles);

                    const fontSize = range(16, 19);

                    y = paragraph(
                        content,
                        columnX,
                        y,
                        width,
                        Math.min(
                            range(100, 220),
                            HEIGHT - y - 65
                        ),
                        fontSize
                    );

                    y += range(8, 17);

                    if (y > HEIGHT - 100) break;
                }

                // Irregular article separators
                if (random() > 0.35) {

                    const length = width * range(0.3, 0.9);

                    rule(
                        columnX + (width - length) / 2,
                        y,
                        columnX + (width + length) / 2,
                        y,
                        range(0.6, 1.5)
                    );
                }

                y += range(25, 45);

                articleIndex++;
            }

            if (column < columnWidths.length - 1) {

                rule(
                    columnX + width + gutter / 2,
                    465,
                    columnX + width + gutter / 2,
                    HEIGHT - 65,
                    0.8
                );
            }

            columnX += width + gutter;
        });


        // 11. FADED PRINT AND PAPER FIBRES

        for (let i = 0; i < 16000; i++) {

            ctx.fillStyle =
                `rgba(225, 199, 160, ${range(0.03, 0.15)})`;

            ctx.fillRect(
                range(0, WIDTH),
                range(0, HEIGHT),
                range(0.5, 3),
                range(0.5, 3)
            );
        }


        // 12. AGED PAPER EDGES

        const edge = ctx.createRadialGradient(
            WIDTH / 2,
            HEIGHT / 2,
            400,
            WIDTH / 2,
            HEIGHT / 2,
            1300
        );

        edge.addColorStop(
            0,
            "rgba(91, 54, 22, 0)"
        );

        edge.addColorStop(
            0.7,
            "rgba(91, 54, 22, 0.025)"
        );

        edge.addColorStop(
            1,
            "rgba(91, 54, 22, 0.18)"
        );

        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        return canvas;
    }


    // 13. CONVERT TO THREE.JS TEXTURE

    function texture(seed = 1898) {

        const canvas = create(seed);

        const map = new THREE.CanvasTexture(canvas);

        map.colorSpace = THREE.SRGBColorSpace;

        map.anisotropy = 8;

        map.generateMipmaps = true;

        map.minFilter = THREE.LinearMipmapLinearFilter;

        map.magFilter = THREE.LinearFilter;

        return map;
    }

    return {
        create,
        texture
    };

})();