/*
==========================================================
 Mahjong Ranking Manager
 config.js v2.0
==========================================================
*/

"use strict";

/* ==========================================
   프로그램 정보
========================================== */

const APP = {

    NAME: "Mahjong Ranking Manager",

    VERSION: "1.0",

    STORAGE_KEY: "MahjongRankingData"

};


/* ==========================================
   KML 규칙
========================================== */

const RULE = {

    PLAYER_COUNT: 4,

    START_POINT: 25000,

    RETURN_POINT: 30000,

    OKA: 20000,

    UMA: [

        20,
        10,
        -10,
        -20

    ]

};


/* ==========================================
   좌석
========================================== */

const SEAT = [

    "동",
    "남",
    "서",
    "북"

];


/* ==========================================
   플레이어 색상
========================================== */

const PLAYER_COLOR = [

    "#ef4444",

    "#3b82f6",

    "#22c55e",

    "#f59e0b"

];


/* ==========================================
   LocalStorage 기본 데이터
========================================== */

const DEFAULT_DATA = {

    settings: {

        oka: RULE.OKA,

        uma: [

            20,
            10,
            -10,
            -20

        ]

    },

    players: [],

    games: []

};


/* ==========================================
   메시지
========================================== */

const MESSAGE = {

    SCORE_ERROR:

        "점수의 합은 반드시 100000점이어야 합니다.",

    DUPLICATE_PLAYER:

        "같은 플레이어를 중복 선택할 수 없습니다.",

    PLAYER_EMPTY:

        "플레이어 이름을 입력하세요.",

    SAVE_SUCCESS:

        "경기가 저장되었습니다.",

    DELETE_CONFIRM:

        "삭제하시겠습니까?",

    RESET_CONFIRM:

        "모든 데이터를 삭제하시겠습니까?"

};


/* ==========================================
   DOM
========================================== */

const DOM = {

    playerSelect: [

        "playerEast",

        "playerSouth",

        "playerWest",

        "playerNorth"

    ],

    scoreInput: [

        "scoreEast",

        "scoreSouth",

        "scoreWest",

        "scoreNorth"

    ],

    saveButton:

        "saveGameBtn",

    undoButton:

        "undoGameBtn",

    resetButton:

        "resetAllBtn",

    rankingTable:

        "rankingTable",

    historyTable:

        "historyTable",

    playerList:

        "playerList",

    newPlayer:

        "newPlayerName",

    addPlayer:

        "addPlayerBtn",

    scoreChart:

        "scoreChart"

};


/* ==========================================
   유틸
========================================== */

function clone(obj){

    return JSON.parse(

        JSON.stringify(obj)

    );

}


function uuid(){

    return (

        Date.now().toString(36)

        +

        Math.random()

            .toString(36)

            .substring(2,10)

    );

}


function formatNumber(num){

    return Number(num)

        .toLocaleString("ko-KR");

}


function formatDate(date){

    const d=new Date(date);

    const y=d.getFullYear();

    const m=String(

        d.getMonth()+1

    ).padStart(2,"0");

    const day=String(

        d.getDate()

    ).padStart(2,"0");

    return `${y}-${m}-${day}`;

}


function formatDateTime(date){

    const d=new Date(date);

    const y=d.getFullYear();

    const m=String(

        d.getMonth()+1

    ).padStart(2,"0");

    const day=String(

        d.getDate()

    ).padStart(2,"0");

    const h=String(

        d.getHours()

    ).padStart(2,"0");

    const min=String(

        d.getMinutes()

    ).padStart(2,"0");

    return `${y}-${m}-${day} ${h}:${min}`;

}


/* ==========================================
   점수 검사
========================================== */

function validateScore(scores){

    if(scores.length!==4){

        return false;

    }

    let total=0;

    for(let i=0;i<4;i++){

        total+=Number(scores[i]);

    }

    return total===100000;

}


/* ==========================================
   게임 생성
========================================== */

function createGame(){

    return{

        id:uuid(),

        date:new Date().toISOString(),

        players:["","","",""],

        scores:[25000,25000,25000,25000],

        points:[0,0,0,0]

    };

}


/* ==========================================
   플레이어 생성
========================================== */

function createPlayer(name){

    return{

        name:name,

        totalPoint:0,

        game:0,

        first:0,

        second:0,

        third:0,

        fourth:0,

        tobi:0

    };

}