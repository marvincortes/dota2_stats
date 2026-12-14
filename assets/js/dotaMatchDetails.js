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

        if (matchId) {
            openDotaMatchModal(matchId);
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

async function openDotaMatchModal(matchId) {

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

    // Open modal
    modal.classList.remove("hidden");
    loading.classList.remove("hidden");
    content.classList.add("hidden");

    // Clear previous match data
    radiantContainer.innerHTML = "";
    direContainer.innerHTML = "";
    playerContainer.innerHTML = "";

    matchIdElement.textContent = `Match #${matchId}`;

    document.getElementById("match-result").textContent = "";
    document.getElementById("match-duration").textContent = "";

    document.getElementById("radiant-kills").textContent = "";
    document.getElementById("dire-kills").textContent = "";
    document.getElementById("match_start_time").textContent = "";

    
   

    try {
        const response = await fetch(`${API_URL}/api/steam/match/${matchId}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        

        const data = await response.json();


        if (!data.success) {
            throw new Error(data.error);
        }

        const matchResult = document.getElementById("match-result");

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

        // Match ID
        matchIdElement.textContent =
            `Match #${data.match_id}`;


        // -----------------------------
        // Radiant
        // -----------------------------

    radiantContainer.innerHTML =
    data.radiant.map((player, index) => {
    return `
        <div
            onclick="openPlayerDetails('radiant', ${index})"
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

                <!-- Hero -->
                <img
                    src="${player.hero_image}"
                    alt="${player.hero}"
                    class="w-full
                           aspect-square
                           object-cover
                           rounded-md"
                >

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
                        ${player.username}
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
                        <div class="mt-1 flex flex-row items-center justify-center lg:flex-col lg:leading-none">
                            <span class="text-yellow-500 text-sm lg:mb-1">
                                ⭐
                            </span>
                            <span class="text-xs font-bold text-black">
                                Carry MVP
                            </span>
                        </div>
                                                
                    ` : player.is_support_mvp ? `
                        <div class="mt-1 flex flex-row items-center justify-center lg:flex-col lg:leading-none">
                            <span class="text-yellow-500 text-sm lg:mb-1">
                                ⭐
                            </span>
                            <span class="text-xs font-bold text-black">
                                Top Support
                            </span>
                        </div>
                    ` : ""}

            </div>
        `;

    }).join("");


        // -----------------------------
        // Dire
        // -----------------------------

    direContainer.innerHTML =
    data.dire.map((player, index) => {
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
                    <!-- Hero -->
                    <img
                        src="${player.hero_image}"
                        alt="${player.hero}"
                        class="w-full
                            aspect-square
                            object-cover
                            rounded-md"
                    >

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
                        ${player.username} 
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
                        <div class="mt-1 flex flex-row items-center justify-center lg:flex-col lg:leading-none">
                            <span class="text-yellow-500 text-sm lg:mb-1">
                                ⭐
                            </span>
                            <span class="text-xs font-bold text-black">
                                Carry MVP
                            </span>
                        </div>
                                                
                    ` : player.is_support_mvp ? `
                        <div class="mt-1 flex flex-row items-center justify-center lg:flex-col lg:leading-none">
                            <span class="text-yellow-500 text-sm lg:mb-1">
                                ⭐
                            </span>
                            <span class="text-xs font-bold text-black">
                                Top Support
                            </span>
                        </div>
                    ` : ""}
                </div>
        `;

    }).join("");


        // -----------------------------
        // Your current player
        // -----------------------------
        const player = data.player;

     if (player) {

            const resultClass =
                player.result === "WIN"
                    ? "text-green-600"
                    : "text-red-500";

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

                            <img
                                src="${player.hero_image}"
                                alt="${player.hero}"
                                class="w-14 h-14
                                       rounded-lg
                                       object-cover"
                            >

                            <div>

                                <div
                                    class="font-bold
                                           text-gray-900"
                                >
                                    ${player.hero}
                                </div>

                                <div
                                    class="${resultClass}
                                           text-sm
                                           font-bold"
                                >
                                    ${player.result}
                                </div>

                            </div>

                        </div>


                        <!-- KDA -->

                        <div class="text-center">

                            <div
                                class="text-xs
                                       text-gray-400"
                            >
                                K/D/A
                            </div>

                            <div
                                class="font-bold
                                       text-gray-800"
                            >
                                ${player.kills}
                                /
                                ${player.deaths}
                                /
                                ${player.assists}
                            </div>

                        </div>


                        <!-- Gold -->

                        <div class="text-center">

                            <div
                                class="text-xs
                                       text-gray-400"
                            >
                                Gold
                            </div>

                            <div
                                class="font-bold
                                       text-yellow-500"
                            >
                                ${Number(
                                    player.gold
                                ).toLocaleString()}
                            </div>

                        </div>


                        <!-- Level -->

                        <div class="text-center">

                            <div
                                class="text-xs
                                       text-gray-400"
                            >
                                Level
                            </div>

                            <div
                                class="font-bold
                                       text-gray-800"
                            >
                                ${player.level}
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
        .classList
        .add("hidden");
}

function openPlayerDetails(team, index) {

    const player =
        team === "radiant"
            ? currentMatchData.radiant[index]
            : currentMatchData.dire[index];

    if (!player) {
        return;
    }

    // -----------------------------
    // Items
    // -----------------------------

 const itemsHTML = Array.from({ length: 6 }, (_, slot) => {
    const item = (player.items || []).find(
        item => Number(item.slot) === slot 
    );

    if (!item || !item.image) {
        return `
            <div
                class="w-12 h-12 rounded border border-gray-200 bg-gray-50"
            ></div>
        `;
    }

    return `
        <div class="w-12 h-12">
            <img
                src="${item.image}"
                alt="${item.name}"
                title="${item.name}"
                class="w-12 h-12 rounded border border-gray-300 object-cover"
            >
        </div>
    `;
}).join("");

const steamLink = player.account_id
    ? `
        <a href="https://steamcommunity.com/profiles/${BigInt(player.account_id) + 76561197960265728n}"
           target="_blank"
           rel="noopener noreferrer"
            title="View Steam Profile"
           class="inline-flex items-center text-gray-500 hover:text-blue-500 transition">

            <svg class="w-6 h-4 fill-current" viewBox="0 0 24 24"
                 xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 .48.03.95.08 1.42l5.89 2.43a3.5 3.5 0 0 1 2.04-.65l.18.01 2.63-3.82v-.05a4.63 4.63 0 1 1 4.63 4.63h-.11l-3.76 2.68v.14a3.5 3.5 0 0 1-6.91.72L.47 17.78A12 12 0 1 0 12 0zm4.63 7.37a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5zM7.5 17.5a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5z"/>
            </svg>
        </a>
      `
    : "";

document.getElementById(
    "player-details-content"
).innerHTML = `

    <!-- Hero -->
    <div class="text-center">

        <img
            src="${player.hero_image}"
            alt="${player.hero}"
            class="w-16 h-16 mx-auto rounded-lg object-cover"
        >

        <h3 class="mt-3 text-lg font-bold text-gray-900">
            ${player.username} ${steamLink}

        </h3>

        <p class="text-sm text-gray-500">
            ${player.hero}
        </p>

    </div>


    <!-- KDA -->
    <div class="mt-4 text-center">

        <p class="text-xs text-gray-500">
            K / D / A
        </p>

        <p class="text-lg font-bold text-gray-900">
            ${player.kills}
            /
            ${player.deaths}
            /
            ${player.assists}
        </p>

        <div class="flex items-center justify-center gap-2">
                ${
                    player.rank_image
                        ? `<img
                            src="${player.rank_image}"
                            alt="${player.rank || 'Rank'}"
                            title="${player.rank || 'Rank'}"
                            class="w-8 h-8 object-contain"
                        >`
                        : ""
                }

                <span class="text-sm font-semibod text-gray-700">${player.rank || "Unranked"}</span>
            </div>
    </div>

    <!-- Items -->
    <div class="mt-3">
    <h4 class="text-sm font-bold text-gray-900 mb-3">
        Items
    </h4>

    <div
        class="mx-auto"
        style="
            display: grid;
            grid-template-columns: repeat(3, 48px);
            gap: 8px;
            width: max-content;
        "
    >
        ${itemsHTML}
    </div>
</div>
`;

    // -----------------------------
    // Open second modal
    // -----------------------------

    document
        .getElementById("player-details-modal")
        .classList
        .remove("hidden");
}
