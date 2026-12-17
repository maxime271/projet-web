
/* ========================================== */
/* SAUSAGE - SCRIPT PRINCIPAL                 */
/* ========================================== */


/* ========================================== */
/* 1. TAILLE DU TEXTE                         */
/* ========================================== */

const fontSlider = document.getElementById("font-size-slider");

if (fontSlider) {

    let savedFontSize = localStorage.getItem("fontSize") || 16;

    document.documentElement.style.fontSize = savedFontSize + "px";

    fontSlider.value = savedFontSize;

    fontSlider.addEventListener("input", function() {

        let newSize = fontSlider.value;

        document.documentElement.style.fontSize = newSize + "px";

        localStorage.setItem("fontSize", newSize);

    });

}


/* ========================================== */
/* 2. TRADUCTION FRANÇAIS / ANGLAIS           */
/* ========================================== */

const languageButton = document.getElementById("language-toggle");

let currentLanguage = localStorage.getItem("language") || "fr";

const translations = {

    fr: {

        speed: "Mode Speed",
        infini: "Mode Infini",
        noob: "Mode Noob",
        glouton: "Mode Glouton",
        normal: "Mode Normal",

        commands: "Commandes",
        movement: "Déplacement :",
        up: "Haut",
        left: "Gauche",
        down: "Bas",
        right: "Droite",

        arrows: "Ou utilisez les flèches directionnelles du clavier.",
        score: "Score :",
        fontSize: "Taille du texte",

        gameOver: "PERDU !",
        restart: "Appuyez sur ESPACE pour recommencer",
        start: "Appuyez sur ESPACE pour commencer"

    },

    en: {

        speed: "Speed Mode",
        infini: "Infinite Mode",
        noob: "Noob Mode",
        glouton: "Glutton Mode",
        normal: "Normal Mode",

        commands: "Controls",
        movement: "Movement:",
        up: "Up",
        left: "Left",
        down: "Down",
        right: "Right",

        arrows: "Or use the arrow keys on your keyboard.",
        score: "Score:",
        fontSize: "Text size",

        gameOver: "GAME OVER!",
        restart: "Press SPACE to restart",
        start: "Press SPACE to start"

    }

};


function translatePage() {

    document.querySelectorAll("[data-translate]").forEach(function(element) {

        let key = element.getAttribute("data-translate");

        if (translations[currentLanguage][key]) {

            element.textContent = translations[currentLanguage][key];

        }

    });

    document.documentElement.lang = currentLanguage;

    if (languageButton) {

        languageButton.textContent =
            currentLanguage === "fr"
                ? "Français / English"
                : "English / Français";

    }

    if (typeof drawGame === "function") {

        drawGame();

    }

}


if (languageButton) {

    languageButton.addEventListener("click", function() {

        currentLanguage = currentLanguage === "fr" ? "en" : "fr";

        localStorage.setItem("language", currentLanguage);

        translatePage();

    });

}

translatePage();


/* ========================================== */
/* 3. CONFIGURATION DU JEU                    */
/* ========================================== */

const canvas = document.getElementById("game-canvas");
const scoreDisplay = document.getElementById("score");

if (canvas && scoreDisplay) {

    const ctx = canvas.getContext("2d");

    const tileSize = 20;

    const columns = canvas.width / tileSize;
    const rows = canvas.height / tileSize;

    // Détection automatique de la page

    const page = window.location.pathname
        .split("/")
        .pop()
        .replace(".html", "");

    // Configuration des modes

    const gameMode = {

        normal: {
            speed: 130,
            sauceCount: 1,
            infinite: false
        },

        glouton: {
            speed: 130,
            sauceCount: 7,
            infinite: false
        },

        infini: {
            speed: 130,
            sauceCount: 1,
            infinite: true
        },

        noob: {
            speed: 220,
            sauceCount: 1,
            infinite: false
        },

        speed: {
            speed: 65,
            sauceCount: 1,
            infinite: false
        }

    };

    const settings = gameMode[page] || gameMode.normal;


    /* ========================================== */
    /* 4. VARIABLES DU JEU                        */
    /* ========================================== */

    let sausage = [];
    let apples = [];

    let direction;
    let nextDirection;

    let score = 0;

    let gameRunning = false;
    let gameStarted = false;
    let gameOver = false;

    let gameInterval = null;


    /* ========================================== */
    /* 5. INITIALISATION                          */
    /* ========================================== */

    function initGame() {

        clearInterval(gameInterval);

        sausage = [

            { x: 8, y: 10 },
            { x: 7, y: 10 },
            { x: 6, y: 10 }

        ];

        direction = { x: 1, y: 0 };
        nextDirection = { x: 1, y: 0 };

        score = 0;

        apples = [];

        gameRunning = false;
        gameStarted = false;
        gameOver = false;

        scoreDisplay.textContent = score;

        for (let i = 0; i < settings.sauceCount; i++) {

            createApple();

        }

        drawGame();

    }


    /* ========================================== */
    /* 6. CREATION DES TACHES DE SAUCE            */
    /* ========================================== */

    function createApple() {

        let apple;
        let positionOccupied;

        let attempts = 0;

        do {

            apple = {

                x: Math.floor(Math.random() * columns),
                y: Math.floor(Math.random() * rows)

            };

            positionOccupied = sausage.some(part =>
                part.x === apple.x && part.y === apple.y
            );

            positionOccupied = positionOccupied ||
                apples.some(item =>
                    item.x === apple.x && item.y === apple.y
                );

            attempts++;

        } while (positionOccupied && attempts < 1000);

        if (!positionOccupied) {

            apples.push(apple);

        }

    }


    /* ========================================== */
    /* 7. COMMANDES DU CLAVIER                    */
    /* ========================================== */

    document.addEventListener("keydown", function(event) {

        const key = event.key.toLowerCase();

        const controls = {

            arrowup: { x: 0, y: -1 },
            z: { x: 0, y: -1 },
            w: { x: 0, y: -1 },

            arrowdown: { x: 0, y: 1 },
            s: { x: 0, y: 1 },

            arrowleft: { x: -1, y: 0 },
            q: { x: -1, y: 0 },
            a: { x: -1, y: 0 },

            arrowright: { x: 1, y: 0 },
            d: { x: 1, y: 0 }

        };

        if (controls[key] || key === " ") {

            event.preventDefault();

        }

        // Commencer ou recommencer

        if (key === " ") {

            if (!gameRunning) {

                initGame();
                startGame();

            }

            return;

        }

        const newDirection = controls[key];

        if (!newDirection || gameOver) return;

        // Empêcher le demi-tour

        if (

            newDirection.x === -direction.x &&
            newDirection.y === -direction.y

        ) {

            return;

        }

        nextDirection = newDirection;

        if (!gameStarted && !gameOver) {

            startGame();

        }

    });


    /* ========================================== */
    /* 8. DEMARRER LE JEU                         */
    /* ========================================== */

    function startGame() {

        if (gameRunning) return;

        gameRunning = true;
        gameStarted = true;

        gameInterval = setInterval(moveSausage, settings.speed);

    }


    /* ========================================== */
    /* 9. DEPLACEMENT DE LA SAUCISSE              */
    /* ========================================== */

    function moveSausage() {

        if (!gameRunning) return;

        direction = nextDirection;

        const head = {

            x: sausage[0].x + direction.x,
            y: sausage[0].y + direction.y

        };

        const willEat = apples.some(apple =>
            apple.x === head.x && apple.y === head.y
        );

        // MODE NORMAL : collision avec les murs

        if (!settings.infinite) {

            if (

                head.x < 0 ||
                head.x >= columns ||
                head.y < 0 ||
                head.y >= rows

            ) {

                endGame();
                return;

            }

            // Collision avec le corps

            const bodyToCheck = willEat
                ? sausage
                : sausage.slice(0, -1);

            const collision = bodyToCheck.some(part =>
                part.x === head.x && part.y === head.y
            );

            if (collision) {

                endGame();
                return;

            }

        } else {

            // MODE INFINI : traverser les murs

            head.x = (head.x + columns) % columns;
            head.y = (head.y + rows) % rows;

            // Éviter les superpositions avec le corps

            if (sausage.some(part =>
                part.x === head.x && part.y === head.y
            )) {

                return;

            }

        }

        // Déplacement de la tête

        sausage.unshift(head);

        // Détection de la sauce

        const appleIndex = apples.findIndex(apple =>
            apple.x === head.x && apple.y === head.y
        );

        if (appleIndex !== -1) {

            // Augmenter le score

            score += 10;

            scoreDisplay.textContent = score;

            // Retirer la sauce mangée

            apples.splice(appleIndex, 1);

            // Créer une nouvelle sauce

            createApple();

        } else {

            // Faire avancer le corps

            sausage.pop();

        }

        drawGame();

    }


    /* ========================================== */
    /* 10. DESSIN DE LA SAUCISSE                  */
    /* ========================================== */

    function drawSausage() {

        sausage.forEach(function(part, index) {

            const x = part.x * tileSize;
            const y = part.y * tileSize;

            // Dégradé orange

            const gradient = ctx.createLinearGradient(
                x,
                y,
                x + tileSize,
                y + tileSize
            );

            gradient.addColorStop(0, "#ffbd69");
            gradient.addColorStop(0.5, "#ed7028");
            gradient.addColorStop(1, "#c94316");

            ctx.fillStyle = index === 0 ? "#ffad42" : gradient;

            // Corps arrondi

            ctx.beginPath();

            ctx.roundRect(
                x + 1,
                y + 1,
                tileSize - 2,
                tileSize - 2,
                8
            );

            ctx.fill();

            // Contour

            ctx.strokeStyle = "#8b1400";
            ctx.lineWidth = 1.5;

            ctx.stroke();

            // Reflet

            ctx.strokeStyle = "#ffcf89";
            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(x + 5, y + 5);
            ctx.lineTo(x + 12, y + 12);

            ctx.stroke();

            // Yeux

            if (index === 0) {

                ctx.fillStyle = "white";

                ctx.beginPath();

                ctx.arc(x + 7, y + 7, 2.5, 0, Math.PI * 2);
                ctx.arc(x + 14, y + 7, 2.5, 0, Math.PI * 2);

                ctx.fill();

                ctx.fillStyle = "#222";

                ctx.beginPath();

                ctx.arc(x + 7, y + 7, 1, 0, Math.PI * 2);
                ctx.arc(x + 14, y + 7, 1, 0, Math.PI * 2);

                ctx.fill();

            }

        });

    }


    /* ========================================== */
    /* 11. DESSIN DES TACHES DE MOUTARDE          */
    /* ========================================== */

    function drawSauces() {

        apples.forEach(function(sauce) {

            const x = sauce.x * tileSize + tileSize / 2;
            const y = sauce.y * tileSize + tileSize / 2;

            // Ombre légère

            ctx.fillStyle = "rgba(150, 100, 0, 0.15)";

            ctx.beginPath();

            ctx.ellipse(
                x,
                y + 2,
                10,
                8,
                0,
                0,
                Math.PI * 2
            );

            ctx.fill();

            // Couleur de la moutarde

            const gradient = ctx.createRadialGradient(
                x - 3,
                y - 4,
                1,
                x,
                y,
                12
            );

            gradient.addColorStop(0, "#fff18a");
            gradient.addColorStop(0.5, "#ffd21c");
            gradient.addColorStop(1, "#e9a900");

            ctx.fillStyle = gradient;

            // Forme irrégulière

            ctx.beginPath();

            ctx.moveTo(x - 8, y);

            ctx.bezierCurveTo(
                x - 12, y - 9,
                x - 2, y - 12,
                x + 2, y - 7
            );

            ctx.bezierCurveTo(
                x + 12, y - 12,
                x + 13, y + 2,
                x + 6, y + 5
            );

            ctx.bezierCurveTo(
                x + 9, y + 12,
                x - 5, y + 12,
                x - 6, y + 6
            );

            ctx.bezierCurveTo(
                x - 13, y + 5,
                x - 13, y - 3,
                x - 8, y
            );

            ctx.closePath();

            ctx.fill();

            // Contour

            ctx.strokeStyle = "#d69c00";
            ctx.lineWidth = 1.5;

            ctx.stroke();

            // Petit reflet

            ctx.fillStyle = "#fff7bf";

            ctx.beginPath();

            ctx.ellipse(
                x - 3,
                y - 3,
                3,
                2,
                -0.5,
                0,
                Math.PI * 2
            );

            ctx.fill();

        });

    }


    /* ========================================== */
    /* 12. DESSIN DU JEU                          */
    /* ========================================== */

    function drawGame() {

        // Fond crème

        ctx.fillStyle = "#fff8e8";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        // Quadrillage discret

        ctx.strokeStyle = "#f0e5d0";
        ctx.lineWidth = 1;

        for (let x = 0; x <= canvas.width; x += tileSize) {

            ctx.beginPath();

            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);

            ctx.stroke();

        }

        for (let y = 0; y <= canvas.height; y += tileSize) {

            ctx.beginPath();

            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);

            ctx.stroke();

        }

        // Dessiner les éléments

        drawSauces();
        drawSausage();

        // Message de départ

        if (!gameStarted && !gameOver) {

            drawMessage(
                translations[currentLanguage].start
            );

        }

        // Message de fin

        if (gameOver) {

            drawMessage(
                translations[currentLanguage].gameOver
            );

            ctx.fillStyle = "#ffffff";

            ctx.font = "bold 16px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                translations[currentLanguage].restart,
                canvas.width / 2,
                canvas.height / 2 + 35
            );

        }

    }


    /* ========================================== */
    /* 13. MESSAGE AU CENTRE DU JEU               */
    /* ========================================== */

    function drawMessage(message) {

        // Fond transparent sombre

        ctx.fillStyle = "rgba(0, 0, 0, 0.72)";

        ctx.beginPath();

        ctx.roundRect(
            35,
            canvas.height / 2 - 38,
            canvas.width - 70,
            78,
            12
        );

        ctx.fill();

        // Texte orange

        ctx.fillStyle = "#ffd23f";

        ctx.font = "bold 23px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            message,
            canvas.width / 2,
            canvas.height / 2 + 8
        );

    }


    /* ========================================== */
    /* 14. FIN DE PARTIE                          */
    /* ========================================== */

    function endGame() {

        gameRunning = false;
        gameOver = true;

        clearInterval(gameInterval);

        drawGame();

    }


    /* ========================================== */
    /* 15. LANCEMENT DU JEU                       */
    /* ========================================== */

    initGame();

}
