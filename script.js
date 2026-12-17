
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
        start: "Appuyez sur ESPACE pour commencer",

        historyTitle: "📜 L'histoire du Snake",
        historySubtitle: "Avant de jouer, un peu d'histoire !",
        historyProgress: "Progression : ",
        historyButton: "🌭 Accéder au jeu !"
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

        historyTitle: "📜 The History of Snake",
        historySubtitle: "Before playing, a little bit of history!",
        historyProgress: "Progress: ",
        historyButton: "🌭 Play the game!"
    }
};


/* ========================================== */
/* 3. ÉLÉMENTS DE L'HISTORIQUE                */
/* ========================================== */

// Déclarés avant translatePage() pour éviter
// une erreur d'initialisation JavaScript.

const historySection = document.getElementById("history-section");
const gameSection = document.getElementById("game-section");
const progressFill = document.getElementById("history-progress-fill");
const progressText = document.getElementById("history-progress-text");
const unlockButton = document.getElementById("unlock-game");


/* ========================================== */
/* 4. TRADUCTION DE L'HISTORIQUE              */
/* ========================================== */

function translateHistory() {

    if (!historySection) return;

    const title = historySection.querySelector("h2");
    const subtitle = historySection.querySelector(".history-subtitle");

    if (title) {
        title.textContent = translations[currentLanguage].historyTitle;
    }

    if (subtitle) {
        subtitle.textContent = translations[currentLanguage].historySubtitle;
    }

    if (progressText) {
        const match = progressText.textContent.match(/\d+/);
        const percent = match ? match[0] : "0";

        progressText.textContent =
            translations[currentLanguage].historyProgress + percent + "%";
    }

    if (unlockButton) {
        unlockButton.textContent =
            translations[currentLanguage].historyButton;
    }
}


/* ========================================== */
/* 5. TRADUCTION DE LA PAGE                   */
/* ========================================== */

function translatePage() {

    document.querySelectorAll("[data-translate]").forEach(function(element) {

        const key = element.getAttribute("data-translate");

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

    translateHistory();

    if (typeof drawGame === "function") {
        drawGame();
    }
}


// Bouton de changement de langue

if (languageButton) {

    languageButton.addEventListener("click", function() {

        currentLanguage = currentLanguage === "fr" ? "en" : "fr";

        localStorage.setItem("language", currentLanguage);

        translatePage();

    });

}

// Appliquer la langue enregistrée
translatePage();


/* ========================================== */
/* 6. CONFIGURATION DU JEU                    */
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
    /* 7. VARIABLES DU JEU                        */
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
    /* 8. INITIALISATION                          */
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
    /* 9. CRÉATION DES TACHES DE SAUCE            */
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
    /* 10. COMMANDES DU CLAVIER                   */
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
    /* 11. DÉMARRER LE JEU                        */
    /* ========================================== */

    function startGame() {

        if (gameRunning) return;

        gameRunning = true;
        gameStarted = true;

        gameInterval = setInterval(moveSausage, settings.speed);
    }


    /* ========================================== */
    /* 12. DÉPLACEMENT DE LA SAUCISSE             */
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
    /* 13. DESSIN DE LA SAUCISSE                  */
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
    /* 14. DESSIN DES TACHES DE MOUTARDE          */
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
    /* 15. DESSIN DU JEU                          */
    /* ========================================== */

    function drawGame() {

        // Fond crème

        ctx.fillStyle = "#fff8e8";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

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
            drawMessage(translations[currentLanguage].start);
        }

        // Message de fin

        if (gameOver) {

            drawMessage(translations[currentLanguage].gameOver);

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
    /* 16. MESSAGE AU CENTRE DU JEU               */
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
    /* 17. FIN DE PARTIE                          */
    /* ========================================== */

    function endGame() {

        gameRunning = false;
        gameOver = true;

        clearInterval(gameInterval);

        drawGame();
    }


    /* ========================================== */
    /* 18. LANCEMENT DU JEU                       */
    /* ========================================== */

    initGame();

}


/* ========================================== */
/* 19. HISTORIQUE ET DÉBLOCAGE DU JEU         */
/* ========================================== */

if (historySection && gameSection && unlockButton) {

    let historyCompleted = false;

    // Cacher le jeu au départ

    gameSection.classList.add("locked");

    // Calculer la progression de lecture

    function updateHistoryProgress() {

        if (historyCompleted) return;

        const sectionTop = historySection.offsetTop;
        const sectionHeight = historySection.offsetHeight;
        const viewportBottom = window.scrollY + window.innerHeight;

        const progress = sectionHeight <= 0
            ? 100
            : Math.max(
                0,
                Math.min(
                    100,
                    Math.round(
                        ((viewportBottom - sectionTop) / sectionHeight) * 100
                    )
                )
            );

        if (progressFill) {
            progressFill.style.width = progress + "%";
        }

        if (progressText) {
            progressText.textContent =
                translations[currentLanguage].historyProgress +
                progress + "%";
        }

        // Débloquer le bouton lorsque le bas de l'historique est atteint

        const reachedBottom = viewportBottom >=
            sectionTop + sectionHeight - 5;

        if (reachedBottom) {
            unlockButton.disabled = false;
            unlockButton.textContent =
                translations[currentLanguage].historyButton;
        }

    }

    window.addEventListener("scroll", updateHistoryProgress);
    window.addEventListener("resize", updateHistoryProgress);

    updateHistoryProgress();

    // Débloquer le jeu

    unlockButton.addEventListener("click", function() {

        if (historyCompleted || unlockButton.disabled) return;

        historyCompleted = true;

        historySection.style.display = "none";

        gameSection.classList.remove("locked");
        gameSection.classList.add("unlocked");

        window.removeEventListener("scroll", updateHistoryProgress);
        window.removeEventListener("resize", updateHistoryProgress);

        // Revenir au niveau du jeu

        gameSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

}
