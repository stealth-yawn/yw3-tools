import { calcAgerankStatusYokaiwatch3 } from "./agerank.js";





export const loadJson = async (jsonFile) => {

    const response = await fetch(jsonFile);

    if (!response.ok) {
        throw new Error(
            `Failed to fetch ${jsonFile}. HTTP Status: ${response.status}`
        );
    }

    const yokaiList = await response.json();

    return yokaiList;
};





const yokaiListListContainer = document.querySelector("#yokaiList-listContainer");

// 要素を作るヘルパー
// className: クラス名(スペース区切り) / text: テキスト / attrs: 属性 / children: 子要素
const el = (tag, className, { text, attrs, children } = {}) => {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    if (attrs) {
        for (const [name, value] of Object.entries(attrs)) {
            element.setAttribute(name, value);
        }
    }

    if (children) element.append(...children);

    return element;
};

// 「ラベル + 値」のペア(contentWrapper)を作る
const createContent = (labelClass, labelText, labelAttrs, valueClass, valueText) => {
    return el("div", "yokaiList-yokai-contentWrapper flex marginBottom", {
        children: [
            el("p", labelClass, { text: labelText, attrs: labelAttrs }),
            el("p", valueClass, { text: valueText }),
        ],
    });
};

// ステータス用(ちから・ようりょく など)
const createStatus = (displayName, className, value) => {
    return createContent(
        "yokaiList-yokai-contentName", displayName,
        { "data-contentName": displayName },
        className, value
    );
};

// 通常の項目用(スキル・攻撃 など)
const createInfo = (labelText, className, value) => {
    return createContent(
        "yokaiList-yokai-contentName", labelText, null,
        className, value
    );
};

const createYokaiElement = (data) => {
    const status = data.isBoss ? data.stats.lv1 : data.stats.lv99; // Lv99のステータスのみ使用

    // ---- ヘッダー ----
    const header = el("div", "flex yokaiList-yokai-header", {
        children: [
            el("p", "yokaiList-yokai-no", {
                text: data.dexNo ? String(data.dexNo).padStart(3, "0") : "???",
            }),
            el("div", "yokaiList-yokai-header-nameAndSoOn flex spaceBetween", {
                children: [
                    el("p", "yokaiList-yokai-妖怪名", { text: data.name }),
                    el("div", "flex yokaiList-yokai-header-nameAndSoOn-classAndRank", {
                        children: [
                            el("p", "yokaiList-yokai-種族", {
                                text: data.tribe,
                                attrs: { "data-yokaiClass": data.tribe },
                            }),
                            el("p", "yokaiList-yokai-ランク", {
                                text: data.rank,
                                attrs: { "data-rank": data.rank },
                            }),
                        ],
                    }),
                ],
            }),
            el("div", "yokaiList-yokai-header-smooth"),
        ],
    });

    // ---- 左側 ----
    const left = el("div", "yokaiList-yokai-left", {
        children: [
            // HP・得意・ニガテ
            el("div", "flex", {
                children: [
                    el("div", "yokaiList-yokai-hpWrapper flex marginBottom", {
                        children: [
                            el("p", "yokaiList-yokai-smallName", { text: "HP" }),
                            el("p", "yokaiList-yokai-status-HP", { text: status.hp }),
                        ],
                    }),
                    el("div", "flex spaceAround fullWidth", {
                        children: [
                            el("div", "yokaiList-yokai-contentWrapper flex marginBottom", {
                                children: [
                                    el("p", "yokaiList-yokai-smallName", { text: "とくい" }),
                                    el("p", "yokaiList-yokai-得意属性", { text: data.strongElement }),
                                ],
                            }),
                            el("div", "yokaiList-yokai-contentWrapper flex marginBottom", {
                                children: [
                                    el("p", "yokaiList-yokai-smallName", { text: "ニガテ" }),
                                    el("p", "yokaiList-yokai-苦手属性", { text: data.weakElement }),
                                ],
                            }),
                        ],
                    }),
                ],
            }),

            // ちから・ようりょく・まもり・すばやさ
            el("div", "", {
                children: [
                    el("div", "flex spaceAround fullWidth", {
                        children: [
                            createStatus("ちから", "yokaiList-yokai-status-力", status.str),
                            createStatus("ようりょく", "yokaiList-yokai-status-妖力", status.spi),
                        ],
                    }),
                    el("div", "flex spaceAround fullWidth", {
                        children: [
                            createStatus("まもり", "yokaiList-yokai-status-守り", status.def),
                            createStatus("すばやさ", "yokaiList-yokai-status-素早さ", status.spd),
                        ],
                    }),
                ],
            }),

            // スキル
            el("div", "", {
                children: [
                    el("div", "flex spaceAround fullWidth", {
                        children: [
                            createInfo("スキル", "yokaiList-yokai-スキル", data.ability?.name),
                        ],
                    }),
                ],
            }),
        ],
    });

    // ---- 右側 ----
    const right = el("div", "yokaiList-yokai-right", {
        children: [
            createInfo("攻撃", "yokaiList-yokai-攻撃", data.skills.attack?.name),
            createInfo("妖術", "yokaiList-yokai-妖術", data.skills.technique?.name),
            createInfo("必殺", "yokaiList-yokai-必殺技", data.skills.soultimate?.name),
            createInfo("取憑", "yokaiList-yokai-とりつく", data.skills.inspirit?.name),
        ],
    });

    return el("div", "yokaiList-yokai", {
        children: [
            header,
            el("div", "flex", { children: [left, right] }),
        ],
    });
};



const dataKeys = [
    "no",
    "妖怪名",
    "Lv99",
    "種族",
    "ランク",
    "得意属性",
    "苦手属性",
    "スキル",
    "攻撃",
    "妖術",
    "必殺技",
    "とりつく",
];

const createDataElements = (dataList) => {

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < dataList.length; i++) {
        const data = dataList[i];

        const keys = Object.keys(data);
        
        // let dataCorrect = true;
        // for (const key of dataKeys) {
        //     if (!keys.includes(key)) {
        //         dataCorrect = false;
        //     }
        // }
        // if (!dataCorrect) continue;


        const yokaiElement = createYokaiElement(data);
        yokaiElement.dataset.yokaiDataIndex = i;
        yokaiElement.dataset.yokaiType = data.isBoss ? 1 : 0;
        fragment.append(yokaiElement);
    }

    yokaiListListContainer.append(fragment);
};










const yokaiListSettingMenu = document.querySelectorAll(".yokaiList-settingMenu");



const keywordMenu = document.querySelector(".yokaiList-settingMenu[data-setting-type='keyword']");
const orderMenu = document.querySelector(".yokaiList-settingMenu[data-setting-type='order']");
const sRankMenu = document.querySelector(".yokaiList-settingMenu[data-setting-type='sRank']");
const yokaiClassMenu = document.querySelector(".yokaiList-settingMenu[data-setting-type='yokaiClass']");
const bossMenu = document.querySelector(".yokaiList-settingMenu[data-setting-type='boss']");


const keywordSearchKeys = [
    "name",
    "strongElement",
    "weakElement",
    "ability.name",
    "skills.attack.name",
    "skills.technique.name",
    "skills.soultimate.name",
    "skills.inspirit.name",
];

const filterDisplayingYokaiList = () => {

    const keyword = keywordMenu.value;
    // const orderValue = orderMenu.value;
    // sRank = sRankMenu.checked;
    const yokaiClass = yokaiClassMenu.value;
    const boss = bossMenu.value;


    for (const yokaiElement of document.querySelectorAll(".yokaiList-yokai")) {
        const index = Number(yokaiElement.dataset.yokaiDataIndex);
        const currentYokaiType = Number(yokaiElement.dataset.yokaiType);
        
        const yokaiData = allYokaiData[currentYokaiType][index];

        let displayOk = true;

        if (yokaiClass !== "all" && yokaiClass !== yokaiData.tribe) {
            displayOk = false;
        }
        if (boss === "noDisplay") {
            if (currentYokaiType === 0) {
                displayOk = true;
            } else {
                displayOk = false;
            }
        } else if (boss === "display") {
            displayOk = true;
        } else if (boss === "onlyDisplay") {
            if (currentYokaiType === 0) {
                displayOk = false;
            } else {
                displayOk = true;
            }
        }

        if (displayOk) {
            for (const adressString of keywordSearchKeys) {
                const adress = adressString.split(".");
                let currentDir = yokaiData;
                for (const key of adress) {
                    currentDir = currentDir?.[key];
                    if (!currentDir) continue;
                }
                if (
                    currentDir &&
                    currentDir.includes(keyword)
                ) {
                    displayOk = true;
                    break;
                } else {
                    displayOk = false;
                }
            }
        }

        if (!displayOk) yokaiElement.dataset.hidden = "true";
        else yokaiElement.dataset.hidden = "false";
    }

}



const rankToNum = {
    E: 5,
    D: 4,
    C: 3,
    B: 2,
    A: 1,
    S: 0,
}
const getRankNum = (rank) => rankToNum[rank] ?? -1;

const sortYokaiDataList = (yokaiDataList, orderValue) => {
    
    const sortedYokaiDataList = [...yokaiDataList].sort((a, b) => {
        if (orderValue.includes("status-")) {
            const string = orderValue.replace("status-", "");
            const aIsBoss = a.isBoss;
            const bIsBoss = b.isBoss;
            const aLvName = aIsBoss ? "lv1" : sRank ? "lv99S" : "lv99";
            const bLvName = bIsBoss ? "lv1" : sRank ? "lv99S" : "lv99";;
            if (string === "total") {
                const bTotal = b.stats[bLvName].hp + b.stats[bLvName].str + b.stats[bLvName].spi + b.stats[bLvName].def + b.stats[bLvName].spd;
                const aTotal = a.stats[aLvName].hp + a.stats[aLvName].str + a.stats[aLvName].spi + a.stats[aLvName].def + a.stats[aLvName].spd;
                return bTotal - aTotal;
                
            } else if (string.includes("add-")) {
                const statuses = string.replace("add-", "").split("+");
                const status1 = statuses[0];
                const status2 = statuses[1];
                return (b.stats[bLvName][status1] + b.stats[bLvName][status2]) - (a.stats[aLvName][status1] + a.stats[aLvName][status2]);
            } else {
                return b.stats[bLvName][string] - a.stats[aLvName][string];
            }
        } else if (orderValue === "ランク") {
            return getRankNum(a.rank) - getRankNum(b.rank);
        } else if (orderValue === "妖怪名") {
            return a.name.localeCompare(b.name, "ja");
        } else if (orderValue === "dexNo") {
            return a.dexNo - b.dexNo;
        }
        return 0;
    });
    
    // ソートされたデータにインデックスを持たせる
    for (let i = 0; i < sortedYokaiDataList.length; i++) {
        const yokaiData = sortedYokaiDataList[i];
        yokaiData.sortedIndex = i;
    }

    return sortedYokaiDataList;
}




let sRank = sRankMenu.checked;

const statusNames = ["HP", "力", "妖力", "守り", "素早さ"];
const statusNamesOfficial = ["hp", "str", "spi", "def", "spd"];

const renderYokaiList = () => {

    const orderValue = orderMenu.value;
    sRank = sRankMenu.checked;

    const yokaiElements = [
        ...document.querySelectorAll(".yokaiList-yokai")
    ];



    // ソート処理
    for (const yokaiData of allYokaiData) {
        sortYokaiDataList(
            yokaiData,
            orderValue
        );
    }

    yokaiElements.sort((a, b) => {
        const aIndex = allYokaiData[
            a.dataset.yokaiType
        ][
            a.dataset.yokaiDataIndex
        ].sortedIndex;

        const bIndex = allYokaiData[
            b.dataset.yokaiType
        ][
            b.dataset.yokaiDataIndex
        ].sortedIndex;

        return aIndex - bIndex;
    });

    
    for (const yokaiElement of yokaiElements) {
        yokaiListListContainer.append(yokaiElement);
        
        if (yokaiElement.dataset.yokaiType === "1") continue;
        
        // アゲランク後ステータスに切り替える処理
        const statusLvName = sRank ? "lv99S" : "lv99";
        const statusDict = allYokaiData[yokaiElement.dataset.yokaiType][yokaiElement.dataset.yokaiDataIndex].stats[statusLvName];

        for (let i = 0; i < statusNames.length; i++) {
            const statusName = statusNames[i];
            const statusNameOfficial = statusNamesOfficial[i];
            yokaiElement.querySelector(`.yokaiList-yokai-status-${statusName}`).textContent = statusDict?.[statusNameOfficial];
        }
    }
}







const allYokaiData = [];

const init = async () => {

    const yokaiData = await loadJson("./json/yokai_all.json");
    const yokaiDataList = yokaiData.yokai;

    const normalYokaiList = [];
    const bossYokaiList = [];
    for (const data of yokaiDataList) {
        // ボスかどうかの情報を追加
        const isBoss = !data.stats.lv99 || data.dexNo === null;
        data.isBoss = isBoss;

        // アゲランク後のステータス情報を追加
        if (!isBoss) {
            const dataLv99 = data.stats.lv99;
            data.stats.lv99S = {
                "hp": calcAgerankStatusYokaiwatch3(dataLv99.hp, getRankNum(data.rank)),
                "str": calcAgerankStatusYokaiwatch3(dataLv99.str, getRankNum(data.rank)),
                "spi": calcAgerankStatusYokaiwatch3(dataLv99.spi, getRankNum(data.rank)),
                "def": calcAgerankStatusYokaiwatch3(dataLv99.def, getRankNum(data.rank)),
                "spd": calcAgerankStatusYokaiwatch3(dataLv99.spd, getRankNum(data.rank))
            };
        }

        if (isBoss) bossYokaiList.push(data);
        else normalYokaiList.push(data);
    }

    allYokaiData.push(normalYokaiList);
    allYokaiData.push(bossYokaiList);
    
    


    createDataElements(normalYokaiList);
    createDataElements(bossYokaiList);

    
    filterDisplayingYokaiList();
    renderYokaiList();
    for (const menu of yokaiListSettingMenu) {
        menu.addEventListener("change", () => {
            filterDisplayingYokaiList();
            renderYokaiList();
        });
    }

}


init();









