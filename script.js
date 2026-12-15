const select = (selector) => document.querySelector(selector);

const selectAll = (selector) => [...document.querySelectorAll(selector)];

const SVG_NS = "http://www.w3.org/2000/svg";

const smooth = "cubic-bezier(0.22, 1, 0.36, 1)";

// 1. HIDE OLD SVG PAPER AND RIBBON

[
  "#back-paper",
  "#front-paper",
  "#paper-folds",
  "#back-ribbon",
  "#ribbon",
  "#ribbon-overlay",
].forEach((selector) => {
  const element = select(selector);

  if (element) {
    element.style.visibility = "hidden";
  }
});

// 2. FLOWER GROUPS

const flowerGroups = [
  "#stems",
  "#foliage",
  "#eucalyptus",
  "#dried-flowers",
  "#daisies-back",
  "#sunflower",
  "#daisies-front",
];

// 3. SAFE ANIMATION WRAPPERS

const animationGroups = new Map();

flowerGroups.forEach((selector) => {
  const group = select(selector);

  if (!group) return;

  const elements = [...group.children];

  const wrappers = [];

  elements.forEach((element) => {
    const wrapper = document.createElementNS(SVG_NS, "g");

    wrapper.classList.add("flower-animation-wrapper");

    group.insertBefore(wrapper, element);

    wrapper.appendChild(element);

    wrapper.style.opacity = "0";

    wrapper.style.transformBox = "fill-box";

    wrapper.style.transformOrigin = "center";

    wrappers.push(wrapper);
  });

  animationGroups.set(selector, wrappers);
});

// 4. ANIMATION FUNCTION

function animate(element, keyframes, duration, delay = 0) {
  return element.animate(keyframes, {
    duration,
    delay,
    easing: smooth,
    fill: "both",
  });
}

// 5. INDIVIDUAL FLOWER PLACEMENT

function placeGroup(selector, delay, stagger, duration, distance = 80) {
  const wrappers = animationGroups.get(selector) || [];

  wrappers.forEach((wrapper, index) => {
    animate(
      wrapper,
      [
        {
          opacity: 0,

          transform: `
                        translateY(${distance}px)
                        scale(1.15)
                    `,
        },

        {
          opacity: 1,

          transform: `
                        translateY(0px)
                        scale(1)
                    `,
        },
      ],

      duration,

      delay + index * stagger,
    );
  });
}

// 6. START NEWSPAPER ANIMATION
// Ribbon starts automatically after both folds.

// 6. START NEWSPAPER ANIMATION

Paper3D.start(animateSatinRibbon);

// Reveal only after animation setup is complete

requestAnimationFrame(() => {
    document
        .getElementById("bouquet-stage")
        .classList.add("ready");
});

// 7. PLACE STEMS

placeGroup("#stems", 4200, 80, 700, 100);

// 8. PLACE GREEN FOLIAGE

placeGroup("#foliage", 4600, 100, 800);

// 9. PLACE EUCALYPTUS

placeGroup("#eucalyptus", 5000, 120, 800);

// 10. PLACE DRIED FLOWERS

placeGroup("#dried-flowers", 5400, 100, 800);

// 11. PLACE BACK DAISIES

placeGroup("#daisies-back", 5800, 150, 900);


// 12. SUNFLOWER SPIN AND BLOOM ANIMATION

const sunflowerWrappers =
    animationGroups.get("#sunflower") || [];

sunflowerWrappers.forEach((wrapper) => {

    wrapper.style.transformBox = "fill-box";
    wrapper.style.transformOrigin = "center";

    animate(
        wrapper,
        [
            {
                opacity: 0,
                transform:
                    "translateY(100px) rotate(-360deg) scale(0.05)"
            },

            {
                opacity: 1,
                transform:
                    "translateY(0px) rotate(-25deg) scale(1.06)",
                offset: 0.8
            },

            {
                opacity: 1,
                transform:
                    "translateY(0px) rotate(0deg) scale(1)"
            }
        ],

        2400,
        6400
    );
});

// 13. PLACE FRONT DAISIES

placeGroup("#daisies-front", 7100, 150, 900);

// 14. AUTOMATICALLY FITTED SATIN RIBBON

function animateSatinRibbon(fit) {
  const overlay = document.getElementById("ribbon-overlay");

  if (!overlay) return;

  overlay.style.display = "block";
  overlay.style.visibility = "visible";
  overlay.style.opacity = "1";
  overlay.style.zIndex = "10";
  overlay.style.position = "absolute";
  overlay.style.inset = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.pointerEvents = "none";

  overlay.querySelector("#satin-ribbon")?.remove();

  const ns = "http://www.w3.org/2000/svg";

  const ribbon = document.createElementNS(ns, "g");

  ribbon.setAttribute("id", "satin-ribbon");

  // Match the actual centre of the newspaper neck

  ribbon.setAttribute("transform", `translate(${fit.center - 400} 0)`);

  // Match the actual width of the newspaper neck

  const half = fit.width / 2;

  ribbon.innerHTML = `

        <defs>

            <linearGradient id="satin-black"
                x1="0%" y1="0%"
                x2="100%" y2="100%">

                <stop offset="0%"
                    stop-color="#080808"/>

                <stop offset="25%"
                    stop-color="#292929"/>

                <stop offset="43%"
                    stop-color="#515151"/>

                <stop offset="57%"
                    stop-color="#171717"/>

                <stop offset="80%"
                    stop-color="#303030"/>

                <stop offset="100%"
                    stop-color="#080808"/>

            </linearGradient>

            <linearGradient id="satin-band"
                x1="0%" y1="0%"
                x2="0%" y2="100%">

                <stop offset="0%"
                    stop-color="#101010"/>

                <stop offset="35%"
                    stop-color="#484848"/>

                <stop offset="65%"
                    stop-color="#191919"/>

                <stop offset="100%"
                    stop-color="#050505"/>

            </linearGradient>

            <radialGradient id="satin-knot">

                <stop offset="0%"
                    stop-color="#454545"/>

                <stop offset="60%"
                    stop-color="#202020"/>

                <stop offset="100%"
                    stop-color="#080808"/>

            </radialGradient>

            <filter id="ribbon-shadow"
                x="-50%" y="-50%"
                width="200%" height="200%">

                <feDropShadow
                    dx="1"
                    dy="4"
                    stdDeviation="3"
                    flood-opacity="0.3"/>

            </filter>

        </defs>


        <!-- Automatically sized ribbon band -->

        <path id="satin-wrap"

            d="M${400 - half} 627
               Q400 635 ${400 + half} 627
               L${398 + half} 650
               Q400 658 ${402 - half} 650 Z"

            fill="url(#satin-band)"

            filter="url(#ribbon-shadow)"/>


        <!-- Left hanging tail -->

        <path id="satin-tail-left"

            d="M391 641
               C365 675 366 711 341 753
               Q321 788 316 820
               L339 807
               L352 828
               C350 783 383 752 387 713
               Q392 676 408 650 Z"

            fill="url(#satin-black)"

            filter="url(#ribbon-shadow)"/>


        <!-- Right hanging tail -->

        <path id="satin-tail-right"

            d="M405 642
               C438 676 429 713 453 754
               Q475 790 471 834
               L451 818
               L437 837
               C448 790 412 752 414 712
               Q414 678 392 652 Z"

            fill="url(#satin-black)"

            filter="url(#ribbon-shadow)"/>


        <!-- Left bow loop -->

        <g id="satin-loop-left">

            <path

                d="M397 638
                   C371 611 321 587 294 605
                   C271 622 287 657 313 667
                   C344 679 378 654 397 638 Z"

                fill="url(#satin-black)"

                filter="url(#ribbon-shadow)"/>

            <path

                d="M390 638
                   C351 613 314 606 302 621
                   C295 637 329 651 390 638 Z"

                fill="#080808"

                opacity="0.8"/>

            <path

                d="M300 611
                   Q335 598 379 627"

                fill="none"

                stroke="#777"

                stroke-width="2"

                opacity="0.35"/>

        </g>


        <!-- Right bow loop -->

        <g id="satin-loop-right">

            <path

                d="M403 638
                   C429 608 480 586 506 605
                   C530 624 512 658 487 667
                   C455 678 422 654 403 638 Z"

                fill="url(#satin-black)"

                filter="url(#ribbon-shadow)"/>

            <path

                d="M410 638
                   C448 613 486 606 498 621
                   C505 638 471 651 410 638 Z"

                fill="#080808"

                opacity="0.8"/>

            <path

                d="M500 611
                   Q465 598 421 627"

                fill="none"

                stroke="#777"

                stroke-width="2"

                opacity="0.35"/>

        </g>


        <!-- Central knot -->

        <path id="satin-knot-center"

            d="M386 624
               Q400 617 414 625
               Q421 639 413 653
               Q400 660 387 652
               Q379 639 386 624 Z"

            fill="url(#satin-knot)"

            filter="url(#ribbon-shadow)"/>

    `;

  // Support SVG and HTML overlay containers

  if (overlay.namespaceURI === ns) {
    overlay.appendChild(ribbon);
  } else {
    overlay.querySelector("#satin-svg")?.remove();

    const svg = document.createElementNS(ns, "svg");

    svg.setAttribute("id", "satin-svg");

    svg.setAttribute("viewBox", "0 0 800 900");

    svg.style.width = "100%";
    svg.style.height = "100%";

    svg.appendChild(ribbon);

    overlay.appendChild(svg);
  }

  // 15. PREPARE RIBBON COMPONENTS

  const parts = [
    "satin-wrap",
    "satin-tail-left",
    "satin-tail-right",
    "satin-loop-left",
    "satin-loop-right",
    "satin-knot-center",
  ];

  parts.forEach((id) => {
    const element = ribbon.querySelector(`#${id}`);

    element.style.opacity = "0";

    element.style.transformBox = "view-box";

    element.style.transformOrigin = "400px 640px";
  });

  function reveal(id, frames, duration, delay) {
    return ribbon.querySelector(`#${id}`).animate(frames, {
      duration,
      delay,
      easing: smooth,
      fill: "both",
    });
  }

  // 16. RIBBON WRAPPING ANIMATION

  reveal(
    "satin-wrap",

    [
      {
        opacity: 0,

        transform: "scaleX(1.8) scaleY(0.4)",
      },

      {
        opacity: 1,

        transform: "scaleX(1) scaleY(1)",
      },
    ],

    700,

    0,
  );

  // 17. LEFT RIBBON TAIL

  reveal(
    "satin-tail-left",

    [
      {
        opacity: 0,

        transform: "rotate(-35deg) scaleY(0.05)",
      },

      {
        opacity: 1,

        transform: "rotate(5deg) scaleY(1.03)",
      },

      {
        opacity: 1,

        transform: "rotate(0deg) scaleY(1)",
      },
    ],

    850,

    600,
  );

  // 18. RIGHT RIBBON TAIL

  reveal(
    "satin-tail-right",

    [
      {
        opacity: 0,

        transform: "rotate(35deg) scaleY(0.05)",
      },

      {
        opacity: 1,

        transform: "rotate(-5deg) scaleY(1.03)",
      },

      {
        opacity: 1,

        transform: "rotate(0deg) scaleY(1)",
      },
    ],

    850,

    800,
  );

  // 19. LEFT BOW LOOP

  reveal(
    "satin-loop-left",

    [
      {
        opacity: 0,

        transform: "rotate(-25deg) scale(0.05)",
      },

      {
        opacity: 1,

        transform: "rotate(4deg) scale(1.06)",
      },

      {
        opacity: 1,

        transform: "rotate(0deg) scale(1)",
      },
    ],

    800,

    1400,
  );

  // 20. RIGHT BOW LOOP

  reveal(
    "satin-loop-right",

    [
      {
        opacity: 0,

        transform: "rotate(25deg) scale(0.05)",
      },

      {
        opacity: 1,

        transform: "rotate(-4deg) scale(1.06)",
      },

      {
        opacity: 1,

        transform: "rotate(0deg) scale(1)",
      },
    ],

    800,

    1700,
  );

// 21. CENTRAL KNOT

const knotAnimation = reveal(
    "satin-knot-center",

    [
        {
            opacity: 0,
            transform: "scale(1.5)"
        },

        {
            opacity: 1,
            transform: "scale(0.9)"
        },

        {
            opacity: 1,
            transform: "scale(1)"
        }
    ],

    600,

    2400
);

// 22. SHOW FINAL MESSAGE AFTER RIBBON

knotAnimation.finished.then(() => {

    const scene = document.querySelector(".scene");

    const message = document.getElementById("message");

    if (!scene || !message) return;

    // Smoothly move the bouquet upward

    scene.classList.add("finished");

    // Reveal the message after a short delay

    setTimeout(() => {

        message.classList.add("visible");

    }, 650);

}).catch(error => {

    console.warn("Final animation interrupted:", error);

});

}
