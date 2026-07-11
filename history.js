/*
==========================================================
 Mahjong Ranking Manager
 history.js v2.0
==========================================================
*/

"use strict";

/* ======================================================
   History
====================================================== */

function getHistory() {

    return Storage.data.games;

}

/* ======================================================
   Sort History
====================================================== */

function getSortedHistory() {

    const list = [];

    Storage.data.games.forEach(function (game) {

        list.push(game);

    });

    list.sort(function (a, b) {

        return new Date(b.date) - new Date(a.date);

    });

    return list;

}

/* ======================================================
   Delete
====================================================== */

function removeHistory(id) {

    if (!confirm(MESSAGE.DELETE_CONFIRM)) {

        return;

    }

    deleteGame(id);

    rebuildStatistics();

    refreshRankingTable();

    refreshStatistics();

    refreshHistoryTable();

    if (typeof updateGraph === "function") {

        updateGraph();

    }

}

/* ======================================================
   Row
====================================================== */

function createHistoryRow(game, number) {

    const tr = document.createElement("tr");

    let html = "";

    html += "<td>" + number + "</td>";

    html += "<td>" +

        formatDateTime(game.date) +

        "</td>";

    for (let i = 0; i < 4; i++) {

        html += "<td>";

        html +=

            "<strong>" +

            game.players[i] +

            "</strong>";

        html += "<br>";

        html +=

            formatNumber(

                game.scores[i]

            );

        html += " / ";

        html +=

            game.points[i].toFixed(1);

        html += "pt";

        html += "</td>";

    }

    html +=

        '<td>' +

        '<button class="deleteGameBtn" data-id="' +

        game.id +

        '">삭제</button>' +

        '</td>';

    tr.innerHTML = html;

    return tr;

}

/* ======================================================
   Refresh Table
====================================================== */

function refreshHistoryTable() {

    const tbody =

        document.querySelector(

            "#historyTable tbody"

        );

    if (!tbody) {

        return;

    }

    tbody.innerHTML = "";

    const history =

        getSortedHistory();

    history.forEach(function (

        game,

        index

    ) {

        tbody.appendChild(

            createHistoryRow(

                game,

                history.length - index

            )

        );

    });

    bindHistoryButtons();

}

/* ======================================================
   Button Event
====================================================== */

function bindHistoryButtons() {

    const buttons =

        document.querySelectorAll(

            ".deleteGameBtn"

        );

    buttons.forEach(function (

        button

    ) {

        button.onclick = function () {

            const id =

                this.dataset.id;

            removeHistory(id);

        };

    });

}/* ======================================================
   Recent Game
====================================================== */

function getRecentGame() {

    if (Storage.data.games.length === 0) {

        return null;

    }

    return Storage.data.games[
        Storage.data.games.length - 1
    ];

}

/* ======================================================
   Search By Player
====================================================== */

function getGamesByPlayer(name) {

    return Storage.data.games.filter(function (game) {

        return game.players.includes(name);

    });

}

/* ======================================================
   Search By Date
====================================================== */

function getGamesByDate(date) {

    return Storage.data.games.filter(function (game) {

        return formatDate(game.date) === date;

    });

}

/* ======================================================
   Find Game
====================================================== */

function findGame(id) {

    return Storage.data.games.find(function (game) {

        return String(game.id) === String(id);

    });

}

/* ======================================================
   Game Number
====================================================== */

function getGameNumber(id) {

    const history = getSortedHistory();

    for (let i = 0; i < history.length; i++) {

        if (String(history[i].id) === String(id)) {

            return history.length - i;

        }

    }

    return 0;

}

/* ======================================================
   History Count
====================================================== */

function getHistoryCount() {

    return Storage.data.games.length;

}

/* ======================================================
   Clear History
====================================================== */

function clearHistory() {

    if (!confirm("모든 경기 기록을 삭제하시겠습니까?")) {

        return false;

    }

    Storage.data.games = [];

    rebuildStatistics();

    Storage.save();

    refreshHistoryTable();

    refreshRankingTable();

    refreshStatistics();

    if (typeof updateGraph === "function") {

        updateGraph();

    }

    return true;

}

/* ======================================================
   Export History
====================================================== */

function exportHistory() {

    return JSON.stringify(

        getSortedHistory(),

        null,

        2

    );

}

/* ======================================================
   Import History
====================================================== */

function importHistory(json) {

    try {

        const games = JSON.parse(json);

        if (!Array.isArray(games)) {

            return false;

        }

        Storage.data.games = games;

        rebuildStatistics();

        Storage.save();

        refreshHistoryTable();

        refreshRankingTable();

        refreshStatistics();

        if (typeof updateGraph === "function") {

            updateGraph();

        }

        return true;

    }

    catch (e) {

        console.error(e);

        return false;

    }

}

/* ======================================================
   Refresh All
====================================================== */

function refreshHistory() {

    refreshHistoryTable();

}

/* ======================================================
   Public API
====================================================== */

window.getHistory = getHistory;

window.getSortedHistory = getSortedHistory;

window.getRecentGame = getRecentGame;

window.getGamesByPlayer = getGamesByPlayer;

window.getGamesByDate = getGamesByDate;

window.findGame = findGame;

window.getGameNumber = getGameNumber;

window.getHistoryCount = getHistoryCount;

window.removeHistory = removeHistory;

window.clearHistory = clearHistory;

window.exportHistory = exportHistory;

window.importHistory = importHistory;

window.refreshHistory = refreshHistory;

window.refreshHistoryTable = refreshHistoryTable;

/* ======================================================
   Initialize
====================================================== */

window.addEventListener(

    "load",

    function () {

        refreshHistoryTable();

    }

);

/* ======================================================
   End of history.js
====================================================== */