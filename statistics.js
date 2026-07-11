/*
==========================================================
 Mahjong Ranking Manager
 statistics.js v2.0
==========================================================
*/

"use strict";

/* ======================================================
   Statistics
====================================================== */

function createStatistics(player){

    return{

        name:player.name,

        game:player.game,

        totalPoint:player.totalPoint,

        averagePoint:0,

        averageRank:0,

        firstRate:0,

        secondRate:0,

        thirdRate:0,

        fourthRate:0,

        tobiRate:0,

        maxPoint:0,

        minPoint:0,

        winStreak:0,

        bestWinStreak:0

    };

}

/* ======================================================
   Point History
====================================================== */

function getPlayerPointHistory(name){

    const history=[];

    let total=0;

    Storage.data.games.forEach(function(game){

        const index=

            game.players.indexOf(name);

        if(index===-1){

            return;

        }

        total+=Number(game.points[index]);

        history.push({

            date:game.date,

            point:Number(game.points[index]),

            total:total

        });

    });

    return history;

}

/* ======================================================
   Max / Min Point
====================================================== */

function calculateMaxMin(stat){

    const history=

        getPlayerPointHistory(

            stat.name

        );

    if(history.length===0){

        stat.maxPoint=0;

        stat.minPoint=0;

        return;

    }

    stat.maxPoint=

        history[0].point;

    stat.minPoint=

        history[0].point;

    history.forEach(function(item){

        if(item.point>

            stat.maxPoint){

            stat.maxPoint=

                item.point;

        }

        if(item.point<

            stat.minPoint){

            stat.minPoint=

                item.point;

        }

    });

}

/* ======================================================
   Winning Streak
====================================================== */

function calculateWinningStreak(stat){

    let current=0;

    let best=0;

    Storage.data.games.forEach(function(game){

        const index=

            game.players.indexOf(

                stat.name

            );

        if(index===-1){

            return;

        }

        const place=

            getPlacement(

                game.scores

            )[index];

        if(place===1){

            current++;

            if(current>best){

                best=current;

            }

        }else{

            current=0;

        }

    });

    stat.winStreak=current;

    stat.bestWinStreak=best;

}

/* ======================================================
   Average
====================================================== */

function calculateAverage(stat){

    if(stat.game===0){

        return;

    }

    stat.averagePoint=

        Number(

            (

                stat.totalPoint/

                stat.game

            )

            .toFixed(2)

        );

    const player=

        findPlayer(

            stat.name

        );

    stat.averageRank=

        Number(

            player.averageRank

            .toFixed(2)

        );

    stat.firstRate=

        player.firstRate;

    stat.secondRate=

        player.secondRate;

    stat.thirdRate=

        player.thirdRate;

    stat.fourthRate=

        player.fourthRate;

    stat.tobiRate=

        player.tobiRate;

}

/* ======================================================
   Player Statistic
====================================================== */

function getPlayerStatistic(name){

    const player=

        findPlayer(name);

    if(!player){

        return null;

    }

    const stat=

        createStatistics(player);

    calculateAverage(stat);

    calculateMaxMin(stat);

    calculateWinningStreak(stat);

    return stat;

}/* ======================================================
   Statistics List
====================================================== */

function getStatisticsList() {

    const list = [];

    Storage.data.players.forEach(function (player) {

        const stat = getPlayerStatistic(player.name);

        if (stat) {

            list.push(stat);

        }

    });

    list.sort(function (a, b) {

        if (b.totalPoint !== a.totalPoint) {

            return b.totalPoint - a.totalPoint;

        }

        return a.averageRank - b.averageRank;

    });

    return list;

}

/* ======================================================
   Statistics Table
====================================================== */

function refreshStatisticsTable() {

    let table = document.getElementById("statisticsTable");

    if (!table) {

        return;

    }

    const tbody = table.querySelector("tbody");

    if (!tbody) {

        return;

    }

    tbody.innerHTML = "";

    const list = getStatisticsList();

    list.forEach(function (stat, index) {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${stat.name}</td>
            <td>${stat.game}</td>
            <td>${stat.totalPoint.toFixed(1)}</td>
            <td>${stat.averagePoint.toFixed(2)}</td>
            <td>${stat.averageRank.toFixed(2)}</td>
            <td>${stat.firstRate.toFixed(1)}%</td>
            <td>${stat.secondRate.toFixed(1)}%</td>
            <td>${stat.thirdRate.toFixed(1)}%</td>
            <td>${stat.fourthRate.toFixed(1)}%</td>
            <td>${stat.tobiRate.toFixed(1)}%</td>
            <td>${stat.maxPoint.toFixed(1)}</td>
            <td>${stat.minPoint.toFixed(1)}</td>
            <td>${stat.bestWinStreak}</td>
        `;

        tbody.appendChild(tr);

    });

}

/* ======================================================
   Summary
====================================================== */

function getOverallSummary() {

    const summary = {

        games: Storage.data.games.length,

        players: Storage.data.players.length,

        totalPoint: 0,

        averagePoint: 0

    };

    Storage.data.players.forEach(function (player) {

        summary.totalPoint += player.totalPoint;

    });

    if (summary.players > 0) {

        summary.averagePoint =

            summary.totalPoint /

            summary.players;

    }

    return summary;

}

/* ======================================================
   Best Player
====================================================== */

function getBestPlayer() {

    const list = getStatisticsList();

    if (list.length === 0) {

        return null;

    }

    return list[0];

}

/* ======================================================
   Worst Player
====================================================== */

function getWorstPlayer() {

    const list = getStatisticsList();

    if (list.length === 0) {

        return null;

    }

    return list[list.length - 1];

}

/* ======================================================
   Refresh
====================================================== */

function refreshStatistics() {

    rebuildStatistics();

    refreshStatisticsTable();

}

/* ======================================================
   Public
====================================================== */

window.getPlayerStatistic = getPlayerStatistic;

window.getStatisticsList = getStatisticsList;

window.refreshStatisticsTable = refreshStatisticsTable;

window.refreshStatistics = refreshStatistics;

window.getOverallSummary = getOverallSummary;

window.getBestPlayer = getBestPlayer;

window.getWorstPlayer = getWorstPlayer;

/* ======================================================
   Initialize
====================================================== */

window.addEventListener(

    "load",

    function () {

        refreshStatisticsTable();

    }

);

/* ======================================================
   End of statistics.js
====================================================== */