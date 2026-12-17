// Le script de tout le site, chargé par chaque page avec defer.
// ==========================================
// SAUSAGE - LANGUE ET TAILLE DU TEXTE
// ==========================================
 
 
// ==========================================
// 1. CHANGER LA TAILLE DU TEXTE
// ==========================================
 
// Récupération du curseur
const fontSlider = document.getElementById("font-size-slider");
 
// Récupération de la taille enregistrée
let savedFontSize = localStorage.getItem("fontSize") || 16;
 
// Appliquer la taille enregistrée
document.documentElement.style.fontSize = savedFontSize + "px";
 
// Positionner le curseur
fontSlider.value = savedFontSize;
 
// Détecter les mouvements du curseur
fontSlider.addEventListener("input", function() {
 
    // Récupérer la nouvelle taille
    let newSize = fontSlider.value;
 
    // Modifier la taille du texte
    document.documentElement.style.fontSize = newSize + "px";
 
    // Enregistrer la taille
    localStorage.setItem("fontSize", newSize);
 
});
 
 
// ==========================================
// 2. CHANGER LA LANGUE
// ==========================================
 
// Récupération du bouton
const languageButton = document.getElementById("language-toggle");
 
// Langue enregistrée
let currentLanguage = localStorage.getItem("language") || "fr";
 
 
// Dictionnaire des traductions
const translations = {
 
    fr: {
        speed: "Mode Speed",
        infini: "Mode Infini",
        noob: "Mode Noob",
        glouton: "Mode Glouton",
 
        commands: "Commandes",
        movement: "Déplacement :",
        up: "Haut",
        left: "Gauche",
        down: "Bas",
        right: "Droite",
 
        arrows: "Ou utilisez les flèches directionnelles du clavier.",
 
        score: "Score :",
        fontSize: "Taille du texte"
    },
 
    en: {
        speed: "Speed Mode",
        infini: "Infinite Mode",
        noob: "Noob Mode",
        glouton: "Glutton Mode",
 
        commands: "Controls",
        movement: "Movement:",
        up: "Up",
        left: "Left",
        down: "Down",
        right: "Right",
 
        arrows: "Or use the arrow keys on your keyboard.",
 
        score: "Score:",
        fontSize: "Text size"
    }
 
};
 
 
// Fonction de traduction
function translatePage() {
 
    // Sélectionner tous les éléments traduisibles
    const elements = document.querySelectorAll("[data-translate]");
 
    elements.forEach(function(element) {
 
        // Récupérer la clé de traduction
        const key = element.getAttribute("data-translate");
 
        // Modifier le texte
        if (translations[currentLanguage][key]) {
 
            element.textContent = translations[currentLanguage][key];
 
        }
 
    });
 
    // Modifier la langue du document
    document.documentElement.lang = currentLanguage;
 
    // Modifier le texte du bouton
    if (currentLanguage === "fr") {
 
        languageButton.textContent = "Français / English";
 
    } else {
 
        languageButton.textContent = "English / Français";
 
    }
 
}
 
 
// Quand on clique sur le bouton
languageButton.addEventListener("click", function() {
 
    // Changer la langue
    if (currentLanguage === "fr") {
 
        currentLanguage = "en";
 
    } else {
 
        currentLanguage = "fr";
 
    }
 
    // Enregistrer la langue
    localStorage.setItem("language", currentLanguage);
 
    // Traduire la page
    translatePage();
 
});
 
 
// Traduire automatiquement au chargement
translatePage();