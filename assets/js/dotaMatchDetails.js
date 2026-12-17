 document
    .getElementById("dota-recent-matches")
    .addEventListener("click", function (event) {

        const matchCard =
            event.target.closest(
                ".recent-dota-match"
            );

        if (!matchCard) {
            return;
        }

        const matchId =
            matchCard.dataset.matchId;
        
        const matchSeq = matchCard.dataset.matchSeq;

        if (matchId && matchSeq) {
            openDotaMatchModal(matchId, matchSeq);
        }
    });
    
    document
    .getElementById("dota-close-modal")
    .addEventListener("click", function () {

        const modal =
            document.getElementById("dota-match-modal");

        modal.classList.add("hidden");

        // Reset previous match data
        document.getElementById(
            "dota-current-player"
        ).innerHTML = "";

        document.getElementById(
            "dota-radiant-heroes"
        ).innerHTML = "";

        document.getElementById(
            "dota-dire-heroes"
        ).innerHTML = "";
    });
     let currentMatchData = null;

async function openDotaMatchModal(matchId, matchSeq) {
    const modal = document.getElementById(
        "dota-match-modal"
    );

    const loading = document.getElementById(
        "dota-match-modal-loading"
    );

    const content = document.getElementById(
        "dota-match-modal-content"
    );

    const radiantContainer = document.getElementById(
        "dota-radiant-heroes"
    );

    const direContainer = document.getElementById(
        "dota-dire-heroes"
    );

    const playerContainer = document.getElementById(
        "dota-current-player"
    );

    const matchIdElement = document.getElementById(
        "dota-modal-match-id"
    );
    // const matchSeqElement = document.getElementById(
    //     "dota-modal-match-seq"
    // );

    // Open modal
    modal.classList.remove("hidden");
    loading.classList.remove("hidden");
    content.classList.add("hidden");

    // Clear previous match data
    radiantContainer.innerHTML = "";
    direContainer.innerHTML = "";
    playerContainer.innerHTML = "";

    matchIdElement.textContent = `Match #${matchId}`;
    // matchSeqElement.textContent = `Match Seq num #${matchSeq}`;

    document.getElementById("match-result").textContent = "";
    document.getElementById("match-duration").textContent = "";

    document.getElementById("radiant-kills").textContent = "";
    document.getElementById("dire-kills").textContent = "";
    document.getElementById("match_start_time").textContent = "";

    
   

    try {
    const response = await fetch(
        `${API_URL}/api/steam/match/${matchId}?seq=${matchSeq}`
    );

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
        throw new Error(data.message || data.error || "Unable to load match.");
    }

    const matchResult = document.getElementById("match-result");

    // -----------------------------
    // MATCH INFORMATION
    // -----------------------------

    document.getElementById("match-duration").textContent =
        data.duration || "";

    document.getElementById("radiant-kills").textContent =
        data.radiant_kills ?? 0;

    document.getElementById("dire-kills").textContent =
        data.dire_kills ?? 0;

    document.getElementById("match_start_time").textContent =
        data.start_time
            ? formatMatchStartTime(data.start_time)
            : "";

    matchIdElement.textContent = `Match #${data.match_id || matchId}`;

    if (data.radiant_win) {
        matchResult.textContent = "Radiant Victory";
        matchResult.className =
            "ml-2 text-sm font-bold text-green-600";
    } else {
        matchResult.textContent = "Dire Victory";
        matchResult.className =
            "ml-2 text-sm font-bold text-red-600";
    }

    currentMatchData = data;


    // -----------------------------
    // PLAYER CARD TEMPLATE
    // -----------------------------

    function renderPlayer(player, index, team) {
        const heroId = player.hero_id ?? 0;

        const username =
            player.username ||
            (player.account_id
                ? `Player ${player.account_id}`
                : `Player ${index + 1}`);

        return `
            <div
                onclick="openPlayerDetails('${team}', ${index})"
                class="min-w-0
                       text-center
                       bg-gray-50
                       border
                       border-gray-200
                       rounded-lg
                       p-2
                       cursor-pointer
                       hover:bg-gray-100
                       transition"
            >

                <!-- Hero Portrait -->
                <div class="w-full aspect-square
                            flex items-center justify-center
                            rounded-md bg-gray-200 overflow-hidden">

                    <img
                        src="${player.hero_image || ''}"
                        alt="${player.hero || 'Unknown Hero'}"
                        class="w-full h-full object-cover"
                        loading="lazy"
                        onerror="this.style.display='none'"
                    />

                </div>

                <!-- Player name -->
                <p class="mt-2 text-xs leading-4
                          text-gray-900 break-words
                          line-clamp-2 h-8">
                    ${username}
                </p>

                <!-- KDA -->
                <p class="mt-1 text-xs font-semibold text-gray-700">
                    ${player.kills}/${player.deaths}/${player.assists}
                </p>

                <!-- Gold + Level -->
                <div class="mt-1 flex justify-center gap-3
                            text-xs text-gray-500">
                    <span>
                        💰 ${Number(player.gold || 0).toLocaleString()}
                    </span>

                    <span>
                        LVL ${player.level || 0}
                    </span>
                </div>

                

                <!-- MVP -->
                    ${player.is_core_mvp ? `
                        <div class="mt-1 flex flex-col items-center">
                            <span class="text-yellow-500 text-sm">⭐</span>
                            <span class="text-xs font-bold text-yellow-600">
                                Carry MVP
                            </span>
                        </div>
                    ` : player.is_support_mvp ? `
                        <div class="mt-1 flex flex-col items-center">
                            <span class="text-yellow-500 text-sm">⭐</span>
                            <span class="text-xs font-bold text-yellow-600">
                                Support MVP
                            </span>
                        </div>
                    ` : ""}

            </div>
        `;
    }

    // -----------------------------
    // RADIANT
    // -----------------------------

    radiantContainer.innerHTML =
        (data.radiant || [])
            .map((player, index) =>
                renderPlayer(player, index, "radiant")
            )
            .join("");



        
// -----------------------------
// Dire
// -----------------------------

direContainer.innerHTML =
    (data.dire || []).map((player, index) => {

        const heroId = player.hero_id ?? 0;

        const username =
            player.username ||
            (player.account_id
                ? `Player ${player.account_id}`
                : `Player ${index + 1}`);

        return `
            <div
                onclick="openPlayerDetails('dire', ${index})"
                class="min-w-0
                       text-center
                       bg-gray-50
                       border
                       border-gray-200
                       rounded-lg
                       p-2
                       cursor-pointer
                       hover:bg-gray-100
                       transition"
            >

                <!-- Hero Portrait -->
                <div class="w-full aspect-square
                            flex items-center justify-center
                            rounded-md bg-gray-200 overflow-hidden">

                    <img
                        src="${player.hero_image || ''}"
                        alt="${player.hero || 'Unknown Hero'}"
                        class="w-full h-full object-cover"
                        loading="lazy"
                        onerror="this.style.display='none'"
                    />

                </div>

                <!-- Player name -->
                <p
                    class="mt-2
                           text-xs
                           leading-4
                           text-gray-900
                           break-words
                           line-clamp-2
                           h-8"
                >
                    ${username}
                </p>

                <!-- KDA -->
                <p
                    class="mt-1
                           text-xs
                           font-semibold
                           text-gray-700"
                >
                    ${player.kills}/${player.deaths}/${player.assists}
                </p>

                <!-- Gold + Level -->
                <div
                    class="mt-1
                           flex
                           justify-center
                           gap-3
                           text-xs
                           text-gray-500"
                >
                    <span>
                        💰 ${Number(player.gold || 0).toLocaleString()}
                    </span>

                    <span>
                        LVL ${player.level || 0}
                    </span>
                </div>

                <!-- MVP -->
                ${player.is_core_mvp ? `
                    <div class="mt-1 flex flex-col items-center">
                        <span class="text-yellow-500 text-sm">⭐</span>
                        <span class="text-xs font-bold text-yellow-600">
                            Carry MVP
                        </span>
                    </div>
                ` : player.is_support_mvp ? `
                    <div class="mt-1 flex flex-col items-center">
                        <span class="text-yellow-500 text-sm">⭐</span>
                        <span class="text-xs font-bold text-yellow-600">
                            Support MVP
                        </span>
                    </div>
                ` : ""}

            </div>
        `;

    }).join("");



       
// -----------------------------
// My Hero Picked
// -----------------------------

const player = data.my_player;

if (player) {

    const resultClass = player.win
        ? "text-green-600"
        : "text-red-500";

    const resultText = player.win
        ? "WIN"
        : "LOSE";

    const heroId = player.hero_id ?? 0;

    const username =
        player.username ||
        (player.account_id
            ? `Player ${player.account_id}`
            : "Your Player");

    playerContainer.innerHTML = `

        <div
            class="rounded-xl
                   bg-gray-50
                   border
                   border-gray-200
                   p-4"
        >

            <div
                class="flex
                       flex-wrap
                       items-center
                       justify-between
                       gap-4"
            >

                <!-- Hero -->

                <div
                    class="flex
                           items-center
                           gap-3"
                >

                    <div
                        class="w-14 h-14
                            rounded-lg
                            bg-gray-200
                            overflow-hidden
                            flex
                            items-center
                            justify-center"
                    >
                        <img
                            src="${player.hero_image || ''}"
                            alt="${player.hero || 'Hero'}"
                            class="w-full h-full object-cover"
                            onerror="this.style.display='none'"
                        >
                    </div>

                    <div>

                        <div class="font-bold text-gray-900">
                            ${username}
                        </div>

                       

                        <div
                            class="${resultClass}
                                   text-sm
                                   font-bold"
                        >
                            ${resultText}
                        </div>

                    </div>

                </div>


                <!-- KDA -->

                <div class="text-center">

                    <div class="text-xs text-gray-400">
                        K/D/A
                    </div>

                    <div class="font-bold text-gray-800">
                        ${player.kills}
                        /
                        ${player.deaths}
                        /
                        ${player.assists}
                    </div>

                </div>


                <!-- Gold -->

                <div class="text-center">

                    <div class="text-xs text-gray-400">
                        Gold
                    </div>

                    <div class="font-bold text-yellow-500">
                        ${Number(
                            player.gold || 0
                        ).toLocaleString()}
                    </div>

                </div>


                <!-- Level -->

                <div class="text-center">

                    <div class="text-xs text-gray-400">
                        Level
                    </div>

                    <div class="font-bold text-gray-800">
                        ${player.level || 0}
                    </div>

                </div>


                <!-- GPM -->

                <div class="text-center">

                    <div class="text-xs text-gray-400">
                        GPM
                    </div>

                    <div class="font-bold text-gray-800">
                        ${player.gold_per_min || 0}
                    </div>

                </div>


                <!-- XPM -->

                <div class="text-center">

                    <div class="text-xs text-gray-400">
                        XPM
                    </div>

                    <div class="font-bold text-gray-800">
                        ${player.xp_per_min || 0}
                    </div>

                </div>

            </div>

        </div>
    `;

} else {

    playerContainer.innerHTML = `
        <div class="text-center text-gray-500 py-4">
            Player data unavailable.
        </div>
    `;
}

loading.classList.add("hidden");
content.classList.remove("hidden");

} catch (err) {

    console.error("Dota match details:", err);

    loading.textContent =
        "Unable to load match details. Please try again.";

    loading.classList.remove("hidden");
    content.classList.add("hidden");
}

}


function closePlayerDetails() {

    document
        .getElementById("player-details-modal")
        .classList.add("hidden");

}

async function getPlayerRank(accountId) {
    if (!accountId) return null;

    try {
        const response = await fetch(
            `https://api.opendota.com/api/players/${accountId}`
        );

        if (!response.ok) return null;

        const data = await response.json();
        const rankTier = data.rank_tier;

        if (!rankTier) return null;

        const medal = Math.floor(rankTier / 10);
        const star = rankTier % 10;

        const rankNames = {
            1: "Herald",
            2: "Guardian",
            3: "Crusader",
            4: "Archon",
            5: "Legend",
            6: "Ancient",
            7: "Divine",
            8: "Immortal"
        };

        const rank = rankNames[medal] || "Unknown";

        return {
            rank,
            rank_star: medal === 8 ? null : star,
            rank_tier: rankTier,
            rank_display: medal === 8
                ? rank
                : `${rank} ${star}`
        };

    } catch (error) {
        console.error("Rank lookup failed:", error);
        return null;
    }
}
function getDotaRankImage(rankTier) {
    if (!rankTier) {
        return "assets/images/ranks/unranked.png";
    }

    const medal = Math.floor(Number(rankTier) / 10);

    const rankImages = {
        1: "herald.png",
        2: "guardian.png",
        3: "crusader.png",
        4: "archon.png",
        5: "legend.png",
        6: "ancient.png",
        7: "divine.png",
        8: "immortal.png"
    };

    const filename = rankImages[medal];

    if (!filename) {
        return "assets/images/ranks/unranked.png";
    }

    return `assets/images/ranks/${filename}`;
}

async  function openPlayerDetails(team, index) {
    const upgradeImages = {
    scepter: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/items/ultimate_scepter.png",
    shard: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/items/aghanims_shard.png",
    moonshard: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/items/moon_shard.png"
};

    const player =
        team === "radiant"
            ? currentMatchData.radiant[index]
            : currentMatchData.dire[index];


    if (!player) return;

    const content = document.getElementById(
        "player-details-content"
    );

    // -----------------------------
    // Helpers
    // -----------------------------

    const escapeHTML = (value = "") =>
        String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    const number = value =>
        Number(value || 0).toLocaleString();

    const stat = (label, value) => `
        <div class="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <p class="text-xs text-gray-500">${label}</p>
            <p class="text-base font-bold text-gray-900">
                ${number(value)}
            </p>
        </div>
    `;

    // -----------------------------
    // Steam Profile
    // -----------------------------

    let steamLink = "";

    if (player.account_id) {
        try {
            const accountId = BigInt(player.account_id);

            const steamId = accountId > 76561197960265728n
                ? accountId
                : accountId + 76561197960265728n;

            steamLink = `
                <a href="https://steamcommunity.com/profiles/${steamId}"
                   target="_blank"
                   rel="noopener noreferrer"
                   title="View Steam Profile"
                   class="text-gray-500 hover:text-blue-500">

                    <svg class="w-5 h-5 fill-current"
                         viewBox="0 0 24 24">
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 .48.03.95.08 1.42l5.89 2.43a3.5 3.5 0 0 1 2.04-.65l.18.01 2.63-3.82v-.05a4.63 4.63 0 1 1 4.63 4.63h-.11l-3.76 2.68v.14a3.5 3.5 0 0 1-6.91.72L.47 17.78A12 12 0 1 0 12 0zm4.63 7.37a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5zM7.5 17.5a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0-3.5 0z"/>
                    </svg>
                </a>
            `;
        } catch (error) {
            console.warn("Invalid Steam account ID", error);
        }
    }
    // -----------------------------
    // Ranks Dota player
    // -----------------------------
const rankData = await getPlayerRank(player.account_id);

const rankHTML = `
    <div class="flex items-center justify-center gap-2">

        <img
            src="${getDotaRankImage(rankData?.rank_tier)}"
            alt="${escapeHTML(rankData?.rank || "Unranked")}"
            class="w-8 h-8 object-contain"
        >

        <span class="text-sm font-semibold text-gray-700">
            ${escapeHTML(rankData?.rank || "Unranked")}
            ${rankData?.rank_star != null ? ` ${rankData.rank_star}` : ""}
        </span>

    </div>
`;
    // -----------------------------
    // Item Renderer
    // -----------------------------

    function renderItems(items, slots) {

        return Array.from({ length: slots }, (_, index) => {

            const item = items?.[index];

            if (!item || !item.image) {
                return `
                    <div class="w-12 h-12 rounded-lg
                                border border-gray-200
                                bg-gray-50">
                    </div>
                `;
            }

            return `
                <div class="relative group">
                    <img
                        src="${escapeHTML(item.image)}"
                        alt="${escapeHTML(item.name || "Item")}"
                        title="${escapeHTML(item.name || "Item")}"
                        class="w-12 h-12 rounded-lg
                               border border-gray-300
                               object-cover"
                        loading="lazy"
                    >
                </div>
            `;

        }).join("");
    }

    // -----------------------------
    // Main Inventory
    // -----------------------------

    const mainItems = renderItems(player.items, 6);

    // -----------------------------
    // Backpack
    // -----------------------------

    const backpackItems = renderItems(player.backpack, 3);


    // -----------------------------
    // Aghanim Upgrades
    // -----------------------------

    function renderUpgrade(enabled, image, name) {
    return `
        <div class="flex items-center gap-2 rounded-lg border p-2
                    ${enabled ? 'bg-green-50 border-green-300' : 'bg-gray-50 border-gray-200'}">

            <img src="${image}"
                 alt="${name}"
                 title="${name}"
                 class="w-10 h-10 object-contain"
                 onerror="this.style.display='none'">

            <div class="min-w-0">
                <p class="text-sm font-semibold">${name}</p>
                <p class="text-xs ${enabled ? 'text-green-600' : 'text-gray-500'}">
                    ${enabled ? 'Acquired' : 'Not acquired'}
                </p>
            </div>
        </div>
    `;
}
    
const upgradesHTML = [
    player.aghanims_scepter === true
        ? renderUpgrade(true, upgradeImages.scepter, "Aghanim's Scepter")
        : "",

    player.aghanims_shard === true
        ? renderUpgrade(true, upgradeImages.shard, "Aghanim's Shard")
        : "",

    player.moon_shard === true
        ? renderUpgrade(true, upgradeImages.moonshard, "Moon Shard")
        : ""
].filter(Boolean).join("");

const upgradesSection = upgradesHTML
    ? `<div class="grid grid-cols-2 gap-2 text-gray-900">${upgradesHTML}</div>`
    : "";

// -----------------------------
// Neutral Items
// -----------------------------

const neutralItemsHTML = [
    player.neutral_item,
    player.neutral_item2
]
.filter(item => item)
.map(item => renderUpgrade(true, item.image, item.name))
.join("");

const neutralItemsSection = neutralItemsHTML
    ? `
        <div class="mt-5">
            <h4 class="text-sm font-bold text-gray-900 mb-3">
                Neutral Items
            </h4>

            <div class="grid grid-cols-2 gap-2 text-gray-900">
                ${neutralItemsHTML}
            </div>
        </div>
    `
    : "";
    // -----------------------------
    // Match Result
    // -----------------------------

    const won = player.win === true || player.result === "win";

    const resultHTML = `
        <span class="px-3 py-1 rounded-full text-xs font-bold
            ${won
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }">
            ${won ? "VICTORY" : "DEFEAT"}
        </span>
    `;

// -----------------------------
// Ability Upgrades
// -----------------------------

const abilities = player.ability_upgrades || [];

const abilitiesHTML = abilities.length
    ? abilities.map(ability => `
        <div class="flex flex-col items-center justify-center
                    text-center gap-2 p-3 rounded-lg
                    border border-gray-200 bg-white
                    w-full min-h-[120px]">

            ${ability.image ? `
                <img
                    src="${ability.image}"
                    alt="${ability.name}"
                    title="${ability.name}"
                    class="w-8 h-8 rounded-md object-cover"
                >
            ` : ""}

            <div class="min-w-0 w-full">
                <p class="text-xs font-semibold text-gray-800">
                    ${ability.name}
                </p>

                <p class="text-[12px] text-gray-500 mt-1">
                    <span class="text-sm font-semibold"> Level ${ability.level}  </span> ·
                    ${Math.floor(ability.time / 60)}:${String(
                        ability.time % 60
                    ).padStart(2, "0")}
                </p>
            </div>
        </div>
    `).join("")
    : `<p class="col-span-2 text-center text-xs text-gray-400">
           No ability data available
       </p>`;

    // -----------------------------
    // Player Details HTML
    // -----------------------------

    content.innerHTML = `

        <!-- Hero Header -->

        <div class="text-center">

            <img
                src="${escapeHTML(player.hero_image || "")}"
                alt="${escapeHTML(player.hero || "Hero")}"
                class="w-20 h-20 mx-auto rounded-xl object-cover"
            >

            <div class="flex items-center justify-center gap-2 mt-3">

                <h3 class="text-lg font-bold text-gray-900">
                    ${escapeHTML(player.username || "Anonymous")}
                </h3>

                ${steamLink}

            </div>

            <p class="text-sm text-gray-500">
                ${escapeHTML(player.hero || "Unknown Hero")}
            </p>

            <div class="mt-2">
                ${resultHTML}
            </div>

        </div>


        <!-- KDA -->

        <div class="mt-5 text-center">

            <p class="text-xs font-semibold text-gray-500">
                KILLS / DEATHS / ASSISTS
            </p>

            <p class="text-2xl font-bold text-gray-900">
                ${number(player.kills)}
                <span class="text-gray-400">/</span>
                ${number(player.deaths)}
                <span class="text-gray-400">/</span>
                ${number(player.assists)}
            </p>

            <div class="flex flex-col items-center justify-center gap-1 mt-2">

                <div class="flex items-center justify-center gap-2">

                    ${rankHTML}

                </div>

            </div>

        </div>


        <!-- Main Inventory -->

        <div class="mt-5">

            <h4 class="text-sm font-bold text-gray-900 mb-3">
                Inventory
            </h4>

            <div class="grid grid-cols-3 gap-2 w-fit mx-auto">
                ${mainItems}
            </div>

        </div>

        <!-- Backpack -->

        <div class="mt-5">

            <h4 class="text-sm font-bold text-gray-900 mb-3">
                Backpack
            </h4>

            <div class="flex justify-center gap-2">
                ${backpackItems}
            </div>

        </div>


       <!-- Aghanim Upgrades -->

        ${upgradesSection
            ? `
                <div class="mt-5">
                    <h4 class="text-sm font-bold text-gray-900 mb-3">
                        Aghanim Upgrades
                    </h4>
                    ${upgradesSection}
                </div>
            `
            : ""
        }

        <!-- Neutral Items -->

        ${neutralItemsSection}

        <!-- Player Statistics -->

        <div class="mt-5">

            <h4 class="text-sm font-bold text-gray-900 mb-3">
                Player Statistics
            </h4>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">

                ${stat("Level", player.level)}
                ${stat("Net Worth", player.net_worth)}
                ${stat("GPM", player.gold_per_min)}
                ${stat("XPM", player.xp_per_min)}
                ${stat("Last Hits", player.last_hits)}
                ${stat("Denies", player.denies)}
                ${stat("Hero Damage", player.hero_damage)}
                ${stat("Tower Damage", player.tower_damage)}
                ${stat("Hero Healing", player.hero_healing)}

            </div>

        </div>



        <!-- Ability Upgrades -->

       <div class="mt-5">
            <h4 class="text-sm font-bold text-gray-900 mb-3">
                Ability Upgrades
            </h4>

            <div class="grid grid-cols-3 gap-3 w-full">
                ${abilitiesHTML}
            </div>
        </div>

    `;


    // -----------------------------
    // Open Player Modal
    // -----------------------------



    document
        .getElementById("player-details-modal")
        .classList.remove("hidden");
}

