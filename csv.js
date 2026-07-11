/*
==========================================================
 Mahjong Ranking Manager
 csv.js v2.0
==========================================================
*/

"use strict";

/* ======================================================
   CSV Header
====================================================== */

const CSV_HEADER = [

    "Date",

    "East",

    "South",

    "West",

    "North",

    "EastScore",

    "SouthScore",

    "WestScore",

    "NorthScore",

    "EastPoint",

    "SouthPoint",

    "WestPoint",

    "NorthPoint"

];

/* ======================================================
   Escape
====================================================== */

function csvEscape(value) {

    if (value === null || value === undefined) {

        return "";

    }

    value = String(value);

    value = value.replace(/"/g, '""');

    return '"' + value + '"';

}

/* ======================================================
   Row
====================================================== */

function createCSVRow(game) {

    const row = [];

    row.push(game.date);

    row.push(game.players[0]);

    row.push(game.players[1]);

    row.push(game.players[2]);

    row.push(game.players[3]);

    row.push(game.scores[0]);

    row.push(game.scores[1]);

    row.push(game.scores[2]);

    row.push(game.scores[3]);

    row.push(game.points[0]);

    row.push(game.points[1]);

    row.push(game.points[2]);

    row.push(game.points[3]);

    return row.map(csvEscape).join(",");

}

/* ======================================================
   CSV Text
====================================================== */

function createCSVText() {

    const lines = [];

    lines.push(CSV_HEADER.join(","));

    Storage.data.games.forEach(function (game) {

        lines.push(

            createCSVRow(game)

        );

    });

    return lines.join("\r\n");

}

/* ======================================================
   Download
====================================================== */

function downloadCSV() {

    const text = createCSVText();

    const blob = new Blob(

        [

            "\uFEFF",

            text

        ],

        {

            type:

            "text/csv;charset=utf-8;"

        }

    );

    const url =

        URL.createObjectURL(blob);

    const a =

        document.createElement("a");

    a.href = url;

    a.download =

        "MahjongRanking.csv";

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);

}

/* ======================================================
   Parse Line
====================================================== */

function parseCSVLine(line) {

    const result = [];

    let value = "";

    let quote = false;

    for (

        let i = 0;

        i < line.length;

        i++

    ) {

        const c = line[i];

        if (c === '"') {

            if (

                quote &&

                line[i + 1] === '"'

            ) {

                value += '"';

                i++;

            }

            else {

                quote = !quote;

            }

            continue;

        }

        if (

            c === "," &&

            !quote

        ) {

            result.push(value);

            value = "";

            continue;

        }

        value += c;

    }

    result.push(value);

    return result;

}

/* ======================================================
   File Reader
====================================================== */

function importCSVFile(file) {

    const reader =

        new FileReader();

    reader.onload = function (e) {

        importCSVText(

            e.target.result

        );

    };

    reader.readAsText(

        file,

        "utf-8"

    );

}/* ======================================================
   Import CSV Text
====================================================== */

function importCSVText(text) {

    text = text.replace(/^\uFEFF/, "");

    const lines = text.split(/\r?\n/);

    if (lines.length <= 1) {

        return false;

    }

    const games = [];

    for (let i = 1; i < lines.length; i++) {

        const line = lines[i].trim();

        if (line === "") {

            continue;

        }

        const row = parseCSVLine(line);

        if (row.length < 13) {

            continue;

        }

        const game = {

            id: uuid(),

            date: row[0],

            players: [

                row[1],

                row[2],

                row[3],

                row[4]

            ],

            scores: [

                Number(row[5]),

                Number(row[6]),

                Number(row[7]),

                Number(row[8])

            ],

            points: [

                Number(row[9]),

                Number(row[10]),

                Number(row[11]),

                Number(row[12])

            ]

        };

        games.push(game);

    }

    Storage.data.games = games;

    rebuildStatistics();

    Storage.save();

    if (typeof refreshRankingTable === "function") {

        refreshRankingTable();

    }

    if (typeof refreshStatistics === "function") {

        refreshStatistics();

    }

    if (typeof refreshHistoryTable === "function") {

        refreshHistoryTable();

    }

    if (typeof updateGraph === "function") {

        updateGraph();

    }

    return true;

}

/* ======================================================
   File Input
====================================================== */

function openCSVFile() {

    const input = document.createElement("input");

    input.type = "file";

    input.accept = ".csv";

    input.onchange = function () {

        if (!this.files.length) {

            return;

        }

        importCSVFile(this.files[0]);

    };

    input.click();

}

/* ======================================================
   CSV Preview
====================================================== */

function previewCSV(text) {

    const lines = text.split(/\r?\n/);

    return lines.slice(0, 10);

}

/* ======================================================
   Export JSON
====================================================== */

function exportJSON() {

    const blob = new Blob(

        [

            JSON.stringify(

                Storage.data,

                null,

                2

            )

        ],

        {

            type: "application/json"

        }

    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "MahjongRanking.json";

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);

}

/* ======================================================
   Import JSON
====================================================== */

function importJSON(file) {

    const reader = new FileReader();

    reader.onload = function (e) {

        try {

            Storage.data = JSON.parse(

                e.target.result

            );

            rebuildStatistics();

            Storage.save();

            refreshRankingTable();

            refreshStatistics();

            refreshHistoryTable();

            if (typeof updateGraph === "function") {

                updateGraph();

            }

        }

        catch (err) {

            console.error(err);

            alert("JSON 파일을 읽을 수 없습니다.");

        }

    };

    reader.readAsText(file, "utf-8");

}

/* ======================================================
   Public
====================================================== */

window.downloadCSV = downloadCSV;

window.openCSVFile = openCSVFile;

window.importCSVText = importCSVText;

window.importCSVFile = importCSVFile;

window.previewCSV = previewCSV;

window.exportJSON = exportJSON;

window.importJSON = importJSON;

/* ======================================================
   End of csv.js
====================================================== */