/*
==========================================================
 Mahjong Ranking Manager
 storage.js v2.0
==========================================================
*/

"use strict";

/* ======================================================
   LocalStorage
====================================================== */

const Storage = {

    data: clone(DEFAULT_DATA),

    load() {

        const raw = localStorage.getItem(APP.STORAGE_KEY);

        if (!raw) {

            this.data = clone(DEFAULT_DATA);

            this.save();

            return;

        }

        try {

            this.data = JSON.parse(raw);

        } catch (e) {

            console.error(e);

            this.data = clone(DEFAULT_DATA);

            this.save();

        }

    },

    save() {

        localStorage.setItem(

            APP.STORAGE_KEY,

            JSON.stringify(this.data)

        );

    },

    reset() {

        this.data = clone(DEFAULT_DATA);

        this.save();

    }

};


/* ======================================================
   Settings
====================================================== */

function getSettings() {

    return Storage.data.settings;

}

function saveSettings() {

    Storage.data.settings.oka =

        Number(

            document.getElementById("oka").value

        );

    Storage.data.settings.uma = [

        Number(document.getElementById("uma1").value),

        Number(document.getElementById("uma2").value),

        Number(document.getElementById("uma3").value),

        Number(document.getElementById("uma4").value)

    ];

    Storage.save();

}


/* ======================================================
   Player
====================================================== */

function getPlayers() {

    return Storage.data.players;

}

function playerExists(name) {

    return Storage.data.players.some(

        p => p.name === name

    );

}

function addPlayer(name) {

    name = name.trim();

    if (name === "") {

        alert(MESSAGE.PLAYER_EMPTY);

        return false;

    }

    if (playerExists(name)) {

        alert("이미 존재하는 플레이어입니다.");

        return false;

    }

    Storage.data.players.push(

        createPlayer(name)

    );

    Storage.save();

    return true;

}

function deletePlayer(name) {

    const used = Storage.data.games.some(game =>

        game.players.includes(name)

    );

    if (used) {

        alert(

            "경기 기록이 있는 플레이어는 삭제할 수 없습니다."

        );

        return false;

    }

    Storage.data.players =

        Storage.data.players.filter(

            p => p.name !== name

        );

    Storage.save();

    return true;

}

function findPlayer(name) {

    return Storage.data.players.find(

        p => p.name === name

    );

}


/* ======================================================
   Game
====================================================== */

function getGames() {

    return Storage.data.games;

}

function addGame(game) {

    Storage.data.games.push(game);

    Storage.save();

}

function getLastGame() {

    if (

        Storage.data.games.length === 0

    ) {

        return null;

    }

    return Storage.data.games[

        Storage.data.games.length - 1

    ];

}

function removeLastGame() {

    if (

        Storage.data.games.length === 0

    ) {

        return false;

    }

    Storage.data.games.pop();

    Storage.save();

    return true;

}

function deleteGame(id) {

    Storage.data.games =

        Storage.data.games.filter(

            game => game.id !== id

        );

    Storage.save();

}

function clearGames() {

    Storage.data.games = [];

    Storage.save();

}


/* ======================================================
   Backup
====================================================== */

function exportStorage() {

    return JSON.stringify(

        Storage.data,

        null,

        2

    );

}

function importStorage(json) {

    try {

        Storage.data =

            JSON.parse(json);

        Storage.save();

        return true;

    }

    catch (e) {

        console.error(e);

        return false;

    }

}/* ======================================================
   Utility
====================================================== */

function getPlayerNames() {

    return Storage.data.players.map(

        p => p.name

    );

}

function getPlayerCount() {

    return Storage.data.players.length;

}

function getGameCount() {

    return Storage.data.games.length;

}


/* ======================================================
   Ranking Data
====================================================== */

function resetPlayerStatistics() {

    Storage.data.players.forEach(player => {

        player.totalPoint = 0;

        player.game = 0;

        player.first = 0;

        player.second = 0;

        player.third = 0;

        player.fourth = 0;

        player.tobi = 0;

    });

}


function rebuildStatistics() {

    resetPlayerStatistics();

    Storage.data.games.forEach(game => {

        game.players.forEach((name, index) => {

            const player = findPlayer(name);

            if (!player) {

                return;

            }

            player.game++;

            player.totalPoint += Number(game.points[index]);

        });

        const ranking = [];

        for (let i = 0; i < 4; i++) {

            ranking.push({

                name: game.players[i],

                score: Number(game.scores[i])

            });

        }

        ranking.sort((a, b) => b.score - a.score);

        ranking.forEach((row, rank) => {

            const player = findPlayer(row.name);

            if (!player) {

                return;

            }

            switch (rank) {

                case 0:

                    player.first++;

                    break;

                case 1:

                    player.second++;

                    break;

                case 2:

                    player.third++;

                    break;

                case 3:

                    player.fourth++;

                    break;

            }

        });

        game.scores.forEach((score, index) => {

            if (Number(score) < 0) {

                const player = findPlayer(

                    game.players[index]

                );

                if (player) {

                    player.tobi++;

                }

            }

        });

    });

    Storage.save();

}


/* ======================================================
   Data Validation
====================================================== */

function validateData() {

    if (!Storage.data.settings) {

        Storage.data.settings = clone(

            DEFAULT_DATA.settings

        );

    }

    if (!Array.isArray(Storage.data.players)) {

        Storage.data.players = [];

    }

    if (!Array.isArray(Storage.data.games)) {

        Storage.data.games = [];

    }

}


/* ======================================================
   Initialize
====================================================== */

function initializeStorage() {

    Storage.load();

    validateData();

    Storage.save();

}


/* ======================================================
   Auto Save Settings
====================================================== */

window.addEventListener(

    "beforeunload",

    function () {

        saveSettings();

    }

);


/* ======================================================
   Public API
====================================================== */

initializeStorage();

window.Storage = Storage;

window.getSettings = getSettings;

window.saveSettings = saveSettings;

window.getPlayers = getPlayers;

window.getPlayerNames = getPlayerNames;

window.getPlayerCount = getPlayerCount;

window.playerExists = playerExists;

window.addPlayer = addPlayer;

window.deletePlayer = deletePlayer;

window.findPlayer = findPlayer;

window.getGames = getGames;

window.getGameCount = getGameCount;

window.addGame = addGame;

window.getLastGame = getLastGame;

window.removeLastGame = removeLastGame;

window.deleteGame = deleteGame;

window.clearGames = clearGames;

window.exportStorage = exportStorage;

window.importStorage = importStorage;

window.rebuildStatistics = rebuildStatistics;

window.initializeStorage = initializeStorage;

/* ======================================================
   End of storage.js
====================================================== */