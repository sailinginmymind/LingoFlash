const TestData = [
    { id: 101, eng: "Water", target: "水", pron: "Shuǐ" },
    { id: 102, eng: "Mountain", target: "山", pron: "Shān" },
    { id: 103, eng: "Moon", target: "月", pron: "Yuè" },
    { id: 104, eng: "Sun", target: "日", pron: "Rì" },
    { id: 105, eng: "Fire", target: "火", pron: "Huǒ" },
    { id: 106, eng: "Wood", target: "木", pron: "Mù" },
    { id: 107, eng: "Gold / Metal", target: "金", pron: "Jīn" },
    { id: 108, eng: "Person", target: "人", pron: "Rén" },
    { id: 109, eng: "Heart", target: "心", pron: "Xīn" },
    { id: 110, eng: "Door", target: "門", pron: "Mén" }
];

// Funzione globale richiamabile da Console per test rapidi
window.importTestWords = () => {
    StorageManager.importWords(TestData);
    location.reload(); // Ricarica per vedere i cambiamenti
};