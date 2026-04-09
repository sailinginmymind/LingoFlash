/**
 * LingoFlash 🎀 Hello Kitty Edition - Professional Core
 * Senior Developer Refactoring: CEDICT Integration
 */

const App = {
    // 1. STATO DELL'APPLICAZIONE
    state: {
        cartellaAttiva: null,
        ultimaParolaEstratta: null,
        isSoluzioneMostrata: false
    },

    // 2. SELETTORI UI
    ui: {
        engInput: document.getElementById('eng-word'),
        targetInput: document.getElementById('target-word'),
        pronInput: document.getElementById('pronunciation'),
        folderList: document.getElementById('folder-list'),
        folderDisplay: document.querySelector('#current-folder-display span'),
        quizWord: document.getElementById('word-to-translate'),
        answerArea: document.getElementById('answer-area'),
        solutionContent: document.getElementById('solution-content'),
        btnShow: document.getElementById('btn-show-answer'),
        suggestions: document.getElementById('suggestions')
    },

    // 3. INIZIALIZZAZIONE
    init() {
        this.bindEvents();
        this.loadSuggestions();
        this.refreshFolders();
        this.setupKeyboardShortcuts();
        console.log("🎀 LingoFlash Core Initialized with CEDICT");
    },

    // 4. EVENT LISTENER
    bindEvents() {
        document.getElementById('btn-add-folder').onclick = () => this.handleCreateFolder();
        document.getElementById('btn-save').onclick = () => this.handleSaveWord();
        document.getElementById('btn-generate').onclick = () => this.handleGenerateQuiz();
        this.ui.btnShow.onclick = () => this.toggleSolution(true);

        this.ui.engInput.oninput = (e) => this.handleAutocomplete(e.target.value);

        const linkImport = document.getElementById('link-import-test');
        if (linkImport) linkImport.onclick = (e) => this.handleImportTest(e);
    },

    // 5. LOGICA DELLE CARTELLE
    refreshFolders() {
        const folders = StorageManager.getFolders();
        const keys = Object.keys(folders);
        this.ui.folderList.innerHTML = "";

        if (keys.length === 0) {
            this.ui.folderList.innerHTML = `<div class="empty-state">🎀 Crea la tua prima cartella!</div>`;
            this.toggleInterface(false);
            return;
        }

        if (!this.state.cartellaAttiva) this.state.cartellaAttiva = keys[0];
        this.toggleInterface(true);
        this.ui.folderDisplay.innerText = this.state.cartellaAttiva;

        keys.forEach(name => {
            const btn = document.createElement('button');
            btn.className = name === this.state.cartellaAttiva ? 'active' : '';
            btn.innerHTML = `<span>📂</span> ${name}`;
            btn.onclick = () => {
                this.state.cartellaAttiva = name;
                this.refreshFolders();
            };
            this.ui.folderList.appendChild(btn);
        });
    },

    handleCreateFolder() {
        const input = document.getElementById('new-folder-name');
        const name = input.value.trim();
        if (name) {
            StorageManager.createFolder(name);
            this.state.cartellaAttiva = name;
            input.value = "";
            this.refreshFolders();
            this.toast(`Cartella "${name}" creata! 🎀`);
        }
    },

    // 6. LOGICA QUIZ & PAROLE
    handleSaveWord() {
        const word = {
            eng: this.ui.engInput.value.trim(),
            target: this.ui.targetInput.value.trim(),
            pron: this.ui.pronInput.value.trim()
        };

        if (word.eng && word.target) {
            StorageManager.saveWord(this.state.cartellaAttiva, word);
            this.ui.engInput.value = this.ui.targetInput.value = this.ui.pronInput.value = "";
            this.ui.engInput.style.backgroundColor = "";
            this.toast("✨ Parola salvata con successo!");
        } else {
            this.toast("⚠️ Compila i campi!", "error");
        }
    },

    handleGenerateQuiz() {
        const folders = StorageManager.getFolders();
        const words = folders[this.state.cartellaAttiva] || [];
        if (words.length === 0) {
            this.toast("Questa cartella è vuota! 🎀", "error");
            return;
        }
        const randomWord = words[Math.floor(Math.random() * words.length)];
        this.state.ultimaParolaEstratta = randomWord;
        this.state.isSoluzioneMostrata = false;
        this.ui.quizWord.innerText = randomWord.eng;
        document.getElementById('result-target').innerText = randomWord.target;
        document.getElementById('result-pronunciation').innerText = randomWord.pron;
        this.ui.answerArea.classList.remove('hidden');
        this.toggleSolution(false);
    },

    toggleSolution(show) {
        this.state.isSoluzioneMostrata = show;
        if (show) {
            this.ui.solutionContent.classList.remove('hidden');
            setTimeout(() => { this.ui.solutionContent.classList.add('reveal'); }, 10);
            this.ui.btnShow.parentElement.classList.add('hidden');
        } else {
            this.ui.solutionContent.classList.remove('reveal');
            this.ui.solutionContent.classList.add('hidden');
            this.ui.btnShow.parentElement.classList.remove('hidden');
        }
    },

    // 7. UTILITY & UX
   handleAutocomplete(val) {
    const search = val.toLowerCase().trim();
    if (search.length < 2 || typeof GLOBAL_DICTIONARY === 'undefined') return;

    // 1. Prova prima la corrispondenza esatta (velocissima)
    let found = GLOBAL_DICTIONARY[search];

    // 2. Se non trova nulla, cerca la parola dentro le altre chiavi
    if (!found) {
        const allKeys = Object.keys(GLOBAL_DICTIONARY);
        // Cerchiamo una chiave che inizia con la parola cercata
        const betterMatch = allKeys.find(key => key.startsWith(search));
        if (betterMatch) {
            found = GLOBAL_DICTIONARY[betterMatch];
        }
    }
    
    if (found) {
        this.ui.targetInput.value = found.target;
        this.ui.pronInput.value = this.formatPinyin(found.pron);
        this.ui.engInput.style.backgroundColor = "rgba(255, 182, 193, 0.2)";
    } else {
        this.ui.targetInput.value = "";
        this.ui.pronInput.value = "";
        this.ui.engInput.style.backgroundColor = "";
    }
},

    loadSuggestions() {
        if (typeof GLOBAL_DICTIONARY === 'undefined') return;
        const limitedKeys = Object.keys(GLOBAL_DICTIONARY).slice(0, 500);
        this.ui.suggestions.innerHTML = limitedKeys
            .map(word => `<option value="${word}">`)
            .join('');
    },

    formatPinyin(text) {
        if (!text) return "";
        const vowels = {
            'a': ['ā', 'á', 'ǎ', 'à'],
            'e': ['ē', 'é', 'ě', 'è'],
            'i': ['ī', 'í', 'ǐ', 'ì'],
            'o': ['ō', 'ó', 'ǒ', 'ò'],
            'u': ['ū', 'ú', 'ǔ', 'ù'],
            'v': ['ǖ', 'ǘ', 'ǚ', 'ǜ']
        };
        return text.replace(/([aeiouv])([1-4])/gi, (m, char, tone) => {
            return vowels[char.toLowerCase()][parseInt(tone) - 1];
        });
    },

    toggleInterface(enabled) {
        const sections = [document.getElementById('input-section'), document.getElementById('quiz-section')];
        sections.forEach(s => {
            s.style.opacity = enabled ? "1" : "0.5";
            s.style.pointerEvents = enabled ? "auto" : "none";
        });
    },

    setupKeyboardShortcuts() {
        window.onkeydown = (e) => {
            if (e.target.tagName === 'INPUT') return;
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.state.ultimaParolaEstratta && !this.state.isSoluzioneMostrata) {
                    this.toggleSolution(true);
                } else {
                    this.handleGenerateQuiz();
                }
            }
        };
    },

    toast(msg, type = "success") {
        const t = document.createElement('div');
        t.className = `toast ${type}`;
        t.innerText = msg;
        t.style = `
            position: fixed; bottom: 20px; right: 20px;
            background: ${type === 'success' ? '#ff4d6d' : '#4a4a4a'};
            color: white; padding: 12px 25px; border-radius: 50px;
            box-shadow: 0 10px 20px rgba(0,0,0,0.1); z-index: 9999;
            animation: kawaiiPopIn 0.3s ease-out;
        `;
        document.body.appendChild(t);
        setTimeout(() => {
            t.style.opacity = "0";
            setTimeout(() => t.remove(), 500);
        }, 2500);
    },

    handleImportTest(e) {
        e.preventDefault();
        if (confirm("Vuoi importare le parole di prova?")) {
            const testWords = typeof TestData !== 'undefined' ? TestData : [];
            testWords.forEach(w => StorageManager.saveWord(this.state.cartellaAttiva || "Generale", w));
            this.refreshFolders();
            this.toast("Parole importate! 🎀");
        }
    }
}; // Fine dell'oggetto App (una sola volta!)

App.init();