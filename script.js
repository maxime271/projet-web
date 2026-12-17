
// ==========================================
// SAUSAGE - SCRIPT PRINCIPAL
// ==========================================


// ==========================================
// 1. TAILLE DU TEXTE
// ==========================================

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


// ==========================================
// 2. TRADUCTION FRANÇAIS / ANGLAIS
// ==========================================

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
        start: "Appuyez sur ESPACE pour commencer",
        victory: "BRAVO !"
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
        start: "Press SPACE to start",
        victory: "WELL DONE!"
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

    // Actualiser le texte du jeu si nécessaire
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


// ==========================================
// 3. CONFIGURATION DU JEU
// ==========================================

const canvas = document.getElementById("game-canvas");
const scoreDisplay = document.getElementById("score");

if (canvas && scoreDisplay) {

    const ctx = canvas.getContext("2d");

    // Taille des cases
    const tileSize = 20;

    const columns = canvas.width / tileSize;
    const rows = canvas.height / tileSize;

    // Détection du mode grâce au nom de la page
    const page = window.location.pathname
        .split("/")
        .pop()
        .replace(".html", "");

    const gameMode = {

        normal: {
            speed: 130,
            appleCount: 1,
            infinite: false
        },

        glouton: {
            speed: 130,
            appleCount: 7,
            infinite: false
        },

        infini: {
            speed: 130,
            appleCount: 1,
            infinite: true
        },

        noob: {
            speed: 220,
            appleCount: 1,
            infinite: false
        },

        speed: {
            speed: 65,
            appleCount: 1,
            infinite: false
        }

    };

    // Mode actuel
    const settings = gameMode[page] || gameMode.normal;


    // ==========================================
    // 4. VARIABLES DU JEU
    // ==========================================

    let sausage;
    let apples;

    let direction;
    let nextDirection;

    let score;

    let gameRunning = false;
    let gameStarted = false;

    let gameOver = false;

    let gameInterval = null;


    // ==========================================
    // 5. INITIALISATION
    // ==========================================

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

        // Création des pommes
        for (let i = 0; i < settings.appleCount; i++) {

            createApple();

        }

        drawGame();

    }


    // ==========================================
    // 6. CRÉATION DES POMMES
    // ==========================================

    function createApple() {

        let apple;

        let positionOccupied;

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

        } while (positionOccupied);

        apples.push(apple);

    }


    // ==========================================
    // 7. COMMANDES DU CLAVIER
    // ==========================================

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

        // Empêcher les flèches de faire défiler la page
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

        // Empêcher de faire demi-tour
        if (
            newDirection.x === -direction.x &&
            newDirection.y === -direction.y
        ) {

            return;

        }

        nextDirection = newDirection;

        // Démarrer automatiquement au premier mouvement
        if (!gameStarted && !gameOver) {

            startGame();

        }

    });


    // ==========================================
    // 8. DÉMARRER LE JEU
    // ==========================================

    function startGame() {

        if (gameRunning) return;

        gameRunning = true;
        gameStarted = true;

        gameInterval = setInterval(moveSausage, settings.speed);

    }


    // ==========================================
    // 9. DÉPLACEMENT DE LA SAUCISSE
    // ==========================================

    function moveSausage() {

        if (!gameRunning) return;

        direction = nextDirection;

        const head = {

            x: sausage[0].x + direction.x,
            y: sausage[0].y + direction.y

        };

        // Vérification des collisions
        if (!settings.infinite) {

            // Collision avec les murs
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
            const willEat = apples.some(apple =>
                apple.x === head.x && apple.y === head.y
            );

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

            // Mode infini : traverser les murs
            head.x = (head.x + columns) % columns;
            head.y = (head.y + rows) % rows;

            // Éviter les superpositions avec le corps
            if (sausage.some(part =>
                part.x === head.x && part.y === head.y
            )) {

                return;

            }

        }

        // Ajouter la nouvelle tête
        sausage.unshift(head);

        // Vérifier si une pomme est mangée
        const appleIndex = apples.findIndex(apple =>
            apple.x === head.x && apple.y === head.y
        );

        if (appleIndex !== -1) {

            // Augmenter le score
            score += 10;

            scoreDisplay.textContent = score;

            // Retirer la pomme mangée
            apples.splice(appleIndex, 1);

            // Créer une nouvelle pomme
            createApple();

        } else {

            // Retirer la dernière partie du corps
            sausage.pop();

        }

        drawGame();

    }


    // ==========================================
    // 10. DESSINER LA SAUCISSE
    // ==========================================

    function drawSausage() {

        sausage.forEach(function(part, index) {

            const x = part.x * tileSize;
            const y = part.y * tileSize;

            // Corps de la saucisse
            ctx.fillStyle = index === 0 ? "#ff9b38" : "#d94b18";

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

            // Petites marques sur la saucisse
            if (index % 3 === 1) {

                ctx.strokeStyle = "#ffca76";
                ctx.lineWidth = 2;

                ctx.beginPath();

                ctx.moveTo(x + 6, y + 5);
                ctx.lineTo(x + 14, y + 15);

                ctx.stroke();

            }

            // Yeux de la tête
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


    // ==========================================
    // 11. DESSINER LES POMMES
    // ==========================================

    function drawApples() {

        apples.forEach(function(apple) {

            const x = apple.x * tileSize + tileSize / 2;
            const y = apple.y * tileSize + tileSize / 2;

            // Pomme rouge
            ctx.fillStyle = "#e52323";

            ctx.beginPath();

            ctx.arc(x, y + 2, 8, 0, Math.PI * 2);

            ctx.fill();

            // Feuille
            ctx.fillStyle = "#25a83b";

            ctx.beginPath();

            ctx.ellipse(
                x + 5,
                y - 8,
                5,
                3,
                -0.5,
                0,
                Math.PI * 2
            );

            ctx.fill();

            // Tige
            ctx.strokeStyle = "#663300";
            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(x, y - 5);
            ctx.lineTo(x, y - 10);

            ctx.stroke();

        });

    }


    // ==========================================
    // 12. DESSINER LE JEU
    // ==========================================

    function drawGame() {

        // Fond blanc
        ctx.fillStyle = "#ffffff";

        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Quadrillage discret
        ctx.strokeStyle = "#eeeeee";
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

        drawApples();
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

            ctx.fillStyle = "#333333";
            ctx.font = "bold 16px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                translations[currentLanguage].restart,
                canvas.width / 2,
                canvas.height / 2 + 35
            );

        }

    }


    // ==========================================
    // 13. MESSAGE AU CENTRE DU JEU
    // ==========================================

    function drawMessage(message) {

        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";

        ctx.fillRect(
            0,
            canvas.height / 2 - 35,
            canvas.width,
            75
        );

        ctx.fillStyle = "#ff9b38";

        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            message,
            canvas.width / 2,
            canvas.height / 2 + 8
        );

    }


    // ==========================================
    // 14. FIN DE PARTIE
    // ==========================================

    function endGame() {

        gameRunning = false;
        gameOver = true;

        clearInterval(gameInterval);

        drawGame();

    }


    // ==========================================
    // 15. LANCEMENT INITIAL
    // ==========================================

    initGame();

}
