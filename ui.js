/*
==========================================================
 Mahjong Ranking Manager
 ui.js v2.0
==========================================================
*/

"use strict";

/* ======================================================
   DOM
====================================================== */

const playerSelects = [
    document.getElementById("playerEast"),
    document.getElementById("playerSouth"),
    document.getElementById("playerWest"),
    document.getElementById("playerNorth")
];

const scoreInputs = [
    document.getElementById("scoreEast"),
    document.getElementById("scoreSouth"),
    document.getElementById("scoreWest"),
    document.getElementById("scoreNorth")
];

/* ======================================================
   Player Select
====================================================== */

function updatePlayerSelects() {

    const names = getPlayerNames();

    playerSelects.forEach(function(select){

        const value = select.value;

        select.innerHTML = "";

        const empty = document.createElement("option");
        empty.value = "";
        empty.textContent = "-- 선택 --";
        select.appendChild(empty);

        names.forEach(function(name){

            const option = document.createElement("option");

            option.value = name;
            option.textContent = name;

            select.appendChild(option);

        });

        select.value = value;

    });

}

/* ======================================================
   Player List
====================================================== */

function updatePlayerList(){

    const area = document.getElementById(

        "playerList"

    );

    area.innerHTML = "";

    Storage.data.players.forEach(function(player){

        const div = document.createElement("div");

        div.className = "playerItem";

        div.innerHTML =

        `
        <span>${player.name}</span>
        <button data-name="${player.name}">
            삭제
        </button>
        `;

        area.appendChild(div);

    });

    area.querySelectorAll("button")

    .forEach(function(button){

        button.onclick = function(){

            const name =

                this.dataset.name;

            deletePlayer(name);

            updatePlayerList();

            updatePlayerSelects();

            refreshRankingTable();

            refreshStatistics();

            updateGraph();

        };

    });

}

/* ======================================================
   Add Player
====================================================== */

function addPlayerButton(){

    const input =

        document.getElementById(

            "newPlayerName"

        );

    const name =

        input.value.trim();

    if(name===""){

        return;

    }

    if(

        addPlayer(name)

    ){

        input.value="";

        updatePlayerList();

        updatePlayerSelects();

    }

}

/* ======================================================
   Score Input
====================================================== */

function clearScoreInput(){

    scoreInputs.forEach(function(input){

        input.value = "";

    });

}

/* ======================================================
   Default Score
====================================================== */

function fillDefaultScore(){

    scoreInputs.forEach(function(input){

        input.value = 25000;

    });

}

/* ======================================================
   Duplicate Check
====================================================== */

function validatePlayerSelection(){

    const values =

        playerSelects

        .map(function(select){

            return select.value;

        })

        .filter(Boolean);

    return (

        new Set(values)

        .size

        ===

        values.length

    );

}

/* ======================================================
   Save Wrapper
====================================================== */

function saveGameUI(){

    if(

        !validatePlayerSelection()

    ){

        alert(

            MESSAGE.DUPLICATE_PLAYER

        );

        return;

    }

    saveCurrentGame();

    clearScoreInput();

    fillDefaultScore();

}

/* ======================================================
   Undo Wrapper
====================================================== */

function undoGameUI(){

    undoCurrentGame();

}

/* ======================================================
   Reset Wrapper
====================================================== */

function resetUI(){

    resetRankingData();

    updatePlayerList();

    updatePlayerSelects();

    fillDefaultScore();

}

/* ======================================================
   Setting
====================================================== */

function loadSetting(){

    document.getElementById(

        "uma1"

    ).value =

    Storage.data.settings.uma[0];

    document.getElementById(

        "uma2"

    ).value =

    Storage.data.settings.uma[1];

    document.getElementById(

        "uma3"

    ).value =

    Storage.data.settings.uma[2];

    document.getElementById(

        "uma4"

    ).value =

    Storage.data.settings.uma[3];

    document.getElementById(

        "oka"

    ).value =

    Storage.data.settings.oka;

}/* ======================================================
   Save Setting
====================================================== */

function saveSettingUI() {

    saveSettings();

    refreshRankingTable();

    refreshStatistics();

    updateGraph();

}

/* ======================================================
   Refresh
====================================================== */

function refreshAllUI() {

    updatePlayerSelects();

    updatePlayerList();

    refreshRankingTable();

    refreshStatistics();

    refreshHistoryTable();

    updateGraph();

}

/* ======================================================
   Keyboard
====================================================== */

function bindKeyboard() {

    document.getElementById(

        "newPlayerName"

    )

    .addEventListener(

        "keydown",

        function(e){

            if(e.key==="Enter"){

                addPlayerButton();

            }

        }

    );

    scoreInputs.forEach(function(input){

        input.addEventListener(

            "keydown",

            function(e){

                if(e.key==="Enter"){

                    saveGameUI();

                }

            }

        );

    });

}

/* ======================================================
   Button Event
====================================================== */

function bindButtons(){

    document

    .getElementById(

        "addPlayerBtn"

    )

    .addEventListener(

        "click",

        addPlayerButton

    );

    document

    .getElementById(

        "saveGameBtn"

    )

    .addEventListener(

        "click",

        saveGameUI

    );

    document

    .getElementById(

        "undoGameBtn"

    )

    .addEventListener(

        "click",

        undoGameUI

    );

    document

    .getElementById(

        "resetAllBtn"

    )

    .addEventListener(

        "click",

        resetUI

    );

document

.getElementById(

    "exportPublicBtn"

)

.addEventListener(

    "click",

    function(){

        const json = exportStorage();

        const blob = new Blob(

            [json],

            {

                type: "application/json"

            }

        );

        const url = URL.createObjectURL(

            blob

        );

        const a = document.createElement(

            "a"

        );

        a.href = url;

        a.download = "data.json";

        a.click();

        URL.revokeObjectURL(

            url

        );

        alert(

            "공개용 data.json이 생성되었습니다."

        );

    }

);

    [

        "uma1",

        "uma2",

        "uma3",

        "uma4",

        "oka"

    ]

    .forEach(function(id){

        document

        .getElementById(id)

        .addEventListener(

            "change",

            saveSettingUI

        );

    });

}

/* ======================================================
   Initialize
====================================================== */

function initializeUI(){

    initializeStorage();

    loadSetting();

    fillDefaultScore();

    updatePlayerSelects();

    updatePlayerList();

    refreshRankingTable();

    refreshStatistics();

    refreshHistoryTable();

    bindButtons();

    bindKeyboard();

}

/* ======================================================
   Window
====================================================== */

if (!location.pathname.endsWith("index-user.html")) {

    window.addEventListener(

        "load",

        function(){

            initializeUI();

        }

    );

}

/* ======================================================
   Public API
====================================================== */

window.updatePlayerSelects =

    updatePlayerSelects;

window.updatePlayerList =

    updatePlayerList;

window.refreshAllUI =

    refreshAllUI;

window.initializeUI =

    initializeUI;

window.saveSettingUI =

    saveSettingUI;

window.saveGameUI =

    saveGameUI;

window.undoGameUI =

    undoGameUI;

window.resetUI =

    resetUI;

/* ======================================================
   End of ui.js
====================================================== */