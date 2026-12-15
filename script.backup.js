const select = selector => document.querySelector(selector);
const selectAll = selector => [...document.querySelectorAll(selector)];

const smooth = "cubic-bezier(0.22, 1, 0.36, 1)";


// 1. ANIMATION HELPER

function animate(element, keyframes, duration, delay = 0, easing = smooth) {

    if (!element) return;

    return element.animate(keyframes, {
        duration,
        delay,
        easing,
        fill: "both"
    });
}


// 2. DISABLE OLD SVG PAPER

[
    "#back-paper",
    "#front-paper",
    "#paper-folds"
].forEach(selector => {

    select(selector).style.display = "none";

});


// 3. PREPARE RIBBON OVERLAY

const ribbonOverlay = select("#ribbon-overlay");
const ribbonTop = select("#ribbon-top");

// Copy gradient definitions into the ribbon SVG
const ribbonDefs = select("#definitions").cloneNode(true);

ribbonDefs.removeAttribute("id");

// Prevent duplicate SVG gradient IDs
ribbonDefs.querySelectorAll("[id]").forEach(element => {

    element.id = "overlay-" + element.id;

});

ribbonOverlay.prepend(ribbonDefs);

// Move ribbon above the 3D wrapper
while (select("#ribbon").firstChild) {

    const element = select("#ribbon").firstChild;

    ribbonTop.appendChild(element);

}

// Update ribbon gradient references
selectAll("#ribbon-top [fill]").forEach(element => {

    const fill = element.getAttribute("fill");

    if (fill.startsWith("url(#")) {

        element.setAttribute(
            "fill",
            fill.replace("url(#", "url(#overlay-")
        );
    }

});


// 4. HIDE COMPONENTS INITIALLY

const components = selectAll(
    "#bouquet > g > *, #ribbon-top > *"
);

components.forEach(element => {

    element.style.opacity = "0";
    element.style.transformBox = "fill-box";
    element.style.transformOrigin = "center";

});


// 5. START THE 3D NEWSPAPER ANIMATION

Paper3D.start();


// 6. FLOWER PLACEMENT HELPER

function placeElements(selector, delay, stagger, duration = 1000) {

    selectAll(selector).forEach((element, index) => {

        const direction = index % 2 === 0 ? -1 : 1;

        animate(element, [

            {
                opacity: 0,
                translate: `${direction * 180}px -150px`,
                rotate: `${direction * 15}deg`,
                scale: "0.85"
            },

            {
                opacity: 1,
                translate: "0 0",
                rotate: "0deg",
                scale: "1"
            }

        ], duration, delay + index * stagger);

    });
}


// 7. PLACE THE STEMS

placeElements(".stem", 2700, 45, 900);


// 8. PLACE THE GREEN LEAVES

placeElements(".foliage-piece", 3100, 130);


// 9. PLACE EUCALYPTUS

placeElements(".eucalyptus-piece", 3500, 150);


// 10. PLACE DRIED FLOWERS

placeElements(".dried-piece", 3900, 110);


// 11. PLACE BACK DAISIES

placeElements("#daisies-back > g", 4300, 90);


// 12. PLACE THE MAIN SUNFLOWER

animate(select("#main-sunflower"), [

    {
        opacity: 0,
        translate: "0 -250px",
        scale: "0.75",
        rotate: "-15deg"
    },

    {
        opacity: 1,
        translate: "0 0",
        scale: "1.025",
        rotate: "2deg",
        offset: 0.85
    },

    {
        opacity: 1,
        translate: "0 0",
        scale: "1",
        rotate: "0deg"
    }

], 1400, 4800);


// 13. PLACE FRONT DAISIES

placeElements("#daisies-front > g", 5400, 100);


// 14. 3D PAPER FOLDING

/*
    Controlled automatically by paper3d.js.

    7.2s  — Left paper starts folding
    8.5s  — Right paper starts folding
    9.3s  — Bottom paper starts gathering
    11.2s — Paper folding completes
*/


// 15. RIBBON ARRIVES FROM BEHIND

animate(select("#ribbon-behind"), [

    {
        opacity: 0,
        translate: "0 160px",
        scale: "2.8 1"
    },

    {
        opacity: 1,
        translate: "0 0",
        scale: "1.8 1",
        offset: 0.65
    },

    {
        opacity: 1,
        translate: "0 0",
        scale: "1 1"
    }

], 1400, 11200);


// 16. RIBBON BAND

animate(select("#ribbon-band"), [

    {
        opacity: 0,
        scale: "2.4 0.8"
    },

    {
        opacity: 1,
        scale: "1.5 1",
        offset: 0.4
    },

    {
        opacity: 1,
        scale: "1 1"
    }

], 1100, 12100);


// 17. FORM THE BLACK BOW

const leftBow = select("#bow-left");
const rightBow = select("#bow-right");

leftBow.style.transformOrigin = "right center";
rightBow.style.transformOrigin = "left center";

animate(leftBow, [

    {
        opacity: 0,
        scale: "0.05",
        rotate: "-40deg"
    },

    {
        opacity: 1,
        scale: "1.08",
        rotate: "5deg",
        offset: 0.8
    },

    {
        opacity: 1,
        scale: "1",
        rotate: "0deg"
    }

], 1100, 13000);

animate(rightBow, [

    {
        opacity: 0,
        scale: "0.05",
        rotate: "40deg"
    },

    {
        opacity: 1,
        scale: "1.08",
        rotate: "-5deg",
        offset: 0.8
    },

    {
        opacity: 1,
        scale: "1",
        rotate: "0deg"
    }

], 1100, 13200);


// 18. CENTRAL KNOT

animate(select("#ribbon-knot"), [

    {
        opacity: 0,
        scale: "0.1"
    },

    {
        opacity: 1,
        scale: "1.15"
    },

    {
        opacity: 1,
        scale: "1"
    }

], 650, 13800);


// 19. RIBBON TAILS

[
    "#ribbon-tail-left",
    "#ribbon-tail-right"

].forEach((selector, index) => {

    const tail = select(selector);

    tail.style.transformOrigin = "top center";

    animate(tail, [

        {
            opacity: 0,
            scale: "0.2 0.05",
            rotate: index === 0 ? "45deg" : "-45deg"
        },

        {
            opacity: 1,
            scale: "1 1.03",
            rotate: index === 0 ? "-8deg" : "8deg",
            offset: 0.75
        },

        {
            opacity: 1,
            scale: "1 1",
            rotate: "0deg"
        }

    ], 1300, 14000 + index * 150);

});


// 20. SATIN HIGHLIGHTS

selectAll(".ribbon-highlight").forEach(highlight => {

    animate(highlight, [

        { opacity: 0 },
        { opacity: 0.35 }

    ], 800, 14500);

});


// 21. SOFT SHADOW

animate(select("#bouquet-shadow"), [

    { opacity: 0 },
    { opacity: 0.16 }

], 1500, 14300);


// 22. REVEAL THE MESSAGE

setTimeout(() => {

    select("#message").classList.add("visible");

}, 15800);


// 23. FLOAT THE ENTIRE BOUQUET

setTimeout(() => {

    select("#bouquet-stage").animate([

        {
            transform: "translateY(0px) rotate(-0.3deg)"
        },

        {
            transform: "translateY(-7px) rotate(0.3deg)"
        },

        {
            transform: "translateY(0px) rotate(-0.3deg)"
        }

    ], {

        duration: 5000,
        iterations: Infinity,
        easing: "ease-in-out"

    });

}, 16800);