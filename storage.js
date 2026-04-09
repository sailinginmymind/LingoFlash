// storage.js

const StorageManager = {
    // Cambiando il nome da 'lingoflash_data' a 'lingoflash_v2', 
    // cancelliamo automaticamente tutte le 41 cartelle vecchie!
    DB_NAME: 'lingoflash_v2', 

    getInitialData() {
        return {
            "Capitolo 1": [
                { id: 1, eng: "Apple", target: "蘋果", pron: "Píngguǒ" },
                { id: 2, eng: "Water", target: "水", pron: "Shuǐ" }
            ],
            "Frasi Comuni": [
                { id: 3, eng: "Hello", target: "你好", pron: "Nǐ hǎo" },
                { id: 4, eng: "Thank you", target: "謝謝", pron: "Xièxiè" }
            ]
        };
    },

    getFolders() {
        const data = localStorage.getItem(this.DB_NAME);
        if (!data) {
            const initial = this.getInitialData();
            localStorage.setItem(this.DB_NAME, JSON.stringify(initial));
            return initial;
        }
        return JSON.parse(data);
    },

    createFolder(name) {
        let folders = this.getFolders();
        if (!folders[name]) {
            folders[name] = [];
            this._saveAll(folders);
        }
    },

    saveWord(folderName, wordObj) {
        let folders = this.getFolders();
        if (!folders[folderName]) folders[folderName] = [];
        folders[folderName].push({ id: Date.now(), ...wordObj });
        this._saveAll(folders);
    },

    _saveAll(data) {
        localStorage.setItem(this.DB_NAME, JSON.stringify(data));
    }
};