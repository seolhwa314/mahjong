/*
==========================================================
 Mahjong Ranking Manager
 ranking.js v2.0
==========================================================
*/

"use strict";

/* ======================================================
   Ranking
====================================================== */

function calculateRanking(scores) {

    const list = [];

    for (let i = 0; i < 4; i++) {

        list.push({

            index: i,

            score: Number(scores[i])

        });

    }

    list.sort(function (a, b) {

        return b.score - a.score;

    });

    return list;

}

/* ======================================================
   Placement
====================================================== */

function getPlacement(scores) {

    const ranking = calculateRanking(scores);

    const result = [0, 0, 0, 0];

    ranking.forEach(function (row, rank) {

        result[row.index] = rank + 1;

    });

    return result;

}

/* ======================================================
   Base Point
====================================================== */

function calculateBasePoint(score) {

    return (score - RULE.RETURN_POINT) / 1000;

}

/* ======================================================
   Uma
====================================================== */

function calculateUma(place) {

    const uma = Storage.data.settings.uma;

    switch (place) {

        case 1:

            return Number(uma[0]);

        case 2:

            return Number(uma[1]);

        case 3:

            return Number(uma[2]);

        case 4:

            return Number(uma[3]);

    }

    return 0;

}

/* ======================================================
   Oka
====================================================== */

function calculateOka(place) {

    if (place === 1) {

        return Storage.data.settings.oka / 1000;

    }

    return 0;

}

/* ======================================================
   Final Point
====================================================== */

function calculatePoint(scores) {

    const placement = getPlacement(scores);

    const result = [];

    for (let i = 0; i < 4; i++) {

        const base = calculateBasePoint(

            Number(scores[i])

        );

        const uma = calculateUma(

            placement[i]

        );

        const oka = calculateOka(

            placement[i]

        );

        result.push(

            base +

            uma +

            oka

        );

    }

    return result;

}

/* ======================================================
   Average Rank
====================================================== */

function calculateAverageRank(player) {

    if (player.game === 0) {

        return 0;

    }

    const total =

        player.first * 1 +

        player.second * 2 +

        player.third * 3 +

        player.fourth * 4;

    return total / player.game;

}

/* ======================================================
   Rate
====================================================== */

function calculateRate(value, total) {

    if (total === 0) {

        return 0;

    }

    return Number(

        (value / total * 100)

        .toFixed(1)

    );

}

/* ======================================================
   Tobi Rate
====================================================== */

function calculateTobiRate(player) {

    if (player.game === 0) {

        return 0;

    }

    return calculateRate(

        player.tobi,

        player.game

    );

}

/* ======================================================
   Average Point
====================================================== */

function calculateAveragePoint(player) {

    if (player.game === 0) {

        return 0;

    }

    return Number(

        (

            player.totalPoint /

            player.game

        )

        .toFixed(2)

    );

}

/* ======================================================
   Player Statistics
====================================================== */

function updatePlayerStatistics() {

    rebuildStatistics();

    Storage.data.players.forEach(function (player) {

        player.firstRate =

            calculateRate(

                player.first,

                player.game

            );

        player.secondRate =

            calculateRate(

                player.second,

                player.game

            );

        player.thirdRate =

            calculateRate(

                player.third,

                player.game

            );

        player.fourthRate =

            calculateRate(

                player.fourth,

                player.game

            );

        player.averageRank =

            calculateAverageRank(

                player

            );

        player.averagePoint =

            calculateAveragePoint(

                player

            );

        player.tobiRate =

            calculateTobiRate(

                player

            );

    });

    Storage.save();

}/* ======================================================
   Ranking Sort
====================================================== */

function getRankingPlayers() {

    const list = [];

    Storage.data.players.forEach(function (player) {

        list.push(player);

    });

    list.sort(function (a, b) {

        if (b.totalPoint !== a.totalPoint) {

            return b.totalPoint - a.totalPoint;

        }

        if (b.first !== a.first) {

            return b.first - a.first;

        }

        if (a.averageRank !== b.averageRank) {

            return a.averageRank - b.averageRank;

        }

        return a.name.localeCompare(b.name);

    });

    return list;

}

/* ======================================================
   Ranking Table
====================================================== */

function refreshRankingTable() {

    updatePlayerStatistics();

    const tbody =

        document.querySelector(

            "#rankingTable tbody"

        );

    tbody.innerHTML = "";

    const ranking =

        getRankingPlayers();

    ranking.forEach(function (player, index) {

        const tr =

            document.createElement("tr");

        tr.innerHTML =

        `
        <td>${index + 1}</td>
        <td>${player.name}</td>
        <td>${player.totalPoint.toFixed(1)}</td>
        <td>${player.game}</td>
        <td>${player.firstRate.toFixed(1)}%</td>
        <td>${player.secondRate.toFixed(1)}%</td>
        <td>${player.thirdRate.toFixed(1)}%</td>
        <td>${player.fourthRate.toFixed(1)}%</td>
        <td>${player.averageRank.toFixed(2)}</td>
        <td>${player.tobiRate.toFixed(1)}%</td>
        `;

        tbody.appendChild(tr);

    });

}

/* ======================================================
   Save Game
====================================================== */

function saveCurrentGame() {

    const players = [

        document.getElementById("playerEast").value,

        document.getElementById("playerSouth").value,

        document.getElementById("playerWest").value,

        document.getElementById("playerNorth").value

    ];

    const scores = [

        Number(document.getElementById("scoreEast").value),

        Number(document.getElementById("scoreSouth").value),

        Number(document.getElementById("scoreWest").value),

        Number(document.getElementById("scoreNorth").value)

    ];

    if (!validateScore(scores)) {

        alert(MESSAGE.SCORE_ERROR);

        return;

    }

    if (new Set(players).size !== 4) {

        alert(MESSAGE.DUPLICATE_PLAYER);

        return;

    }

    const game = {

        id: uuid(),

        date: new Date().toISOString(),

        players: players,

        scores: scores,

        points: calculatePoint(scores)

    };

    addGame(game);

    rebuildStatistics();

    refreshRankingTable();

    if (typeof refreshHistoryTable === "function") {

        refreshHistoryTable();

    }

    if (typeof updateGraph === "function") {

        updateGraph();

    }

}

/* ======================================================
   Undo Game
====================================================== */

function undoCurrentGame() {

    if (!removeLastGame()) {

        return;

    }

    rebuildStatistics();

    refreshRankingTable();

    if (typeof refreshHistoryTable === "function") {

        refreshHistoryTable();

    }

    if (typeof updateGraph === "function") {

        updateGraph();

    }

}

/* ======================================================
   Reset
====================================================== */

function resetRankingData() {

    if (

        !confirm(

            MESSAGE.RESET_CONFIRM

        )

    ) {

        return;

    }

    Storage.reset();

    refreshRankingTable();

    if (typeof refreshHistoryTable === "function") {

        refreshHistoryTable();

    }

    if (typeof updatePlayerList === "function") {

        updatePlayerList();

    }

    if (typeof updateGraph === "function") {

        updateGraph();

    }

}

/* ======================================================
   Initialize
====================================================== */

window.addEventListener(

    "load",

    function () {

        refreshRankingTable();

    }

);

/* ======================================================
   Public
====================================================== */

window.calculateRanking = calculateRanking;

window.getPlacement = getPlacement;

window.calculatePoint = calculatePoint;

window.refreshRankingTable = refreshRankingTable;

window.saveCurrentGame = saveCurrentGame;

window.undoCurrentGame = undoCurrentGame;

window.resetRankingData = resetRankingData;

/* ======================================================
   End of ranking.js
====================================================== */