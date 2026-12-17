async function loadRecentDotaMatches() {

    const container = document.getElementById(
        "dota-recent-matches"
    );

    const loading = document.getElementById(
        "dota-recent-loading"
    );

    const error = document.getElementById(
        "dota-recent-error"
    );

    try {

        const response = await fetch(`${API_URL}/api/steam/matches`);


        if (!response.ok) {
            throw new Error(
                `HTTP ${response.status}`
            );
        }


        const data = await response.json();


        if (!data.success) {
            throw new Error(
                data.error
            );
        }
        


        container.innerHTML = "";


        data.matches.slice(0, 5).forEach(match => {

            const resultClass =
                match.result === "WIN"
                    ? "text-green-600"
                    : "text-red-500";


            container.innerHTML += `

                <div
                    data-match-id="${match.match_id}"
                    data-match-seq="${match.match_seq_num}"
                    class="recent-dota-match
                        bg-white
                        border border-gray-200
                        rounded-xl
                        p-1 md:p-2
                        flex items-center
                        gap-3 md:gap-4
                        hover:shadow-sm
                        hover:border-gray-300
                        cursor-pointer
                        transition"
                >

                    <!-- Hero -->
                    <div
                        class="w-14 h-14
                               md:w-16 md:h-16
                               rounded-lg
                               bg-gray-800
                               flex-shrink-0"
                    >

                        <img
                            src="${match.hero_image}"
                            alt="${match.hero}"
                            class="w-full h-full
                                   object-cover"
                        >

                    </div>


                    <!-- Hero name -->
                    <div class="min-w-0 flex-1 block sm:hidden">

                        <h3 class="font-bold text-gray-900 text-sm">
                            ${match.hero}
                        </h3>

                        <div class="text-xs text-gray-400">
                            <small>${formatMatchStartTime(match.start_time)}</small>
                        </div>

                    </div>


                    <!-- Result -->
                    <div
                        class="text-center
                               w-16
                               flex-shrink-0"
                        >

                        <div
                            class="text-xs
                                   text-gray-400
                                   mb-1"
                        >
                            Result
                        </div>

                        <div
                            class="font-bold
                                   ${resultClass} text-sm"
                        >
                            ${match.result}
                        </div>
                        <div class="text-xs text-gray-500">
                            <small>${match.lobby}</small>
                        </div>

                    </div>


                    <!-- KDA -->
                    <div class="text-center hidden lg:block w-20 flex-shrink-0">

                        <div
                            class="text-xs
                                   text-gray-400
                                   mb-1"
                        >
                            K/D/A
                        </div>

                        <div
                            class="font-base
                                   text-gray-800 text-sm "
                        >
                            ${match.kills}/${match.deaths}/${match.assists}
                        </div>

                    </div>


                    <!-- Duration -->
                    <div class="hidden lg:block text-center w-16 flex-shrink-0">

                        <div
                            class="text-xs
                                   text-gray-400
                                   mb-1"
                        >
                            Duration
                        </div>

                        <div
                            class="text-sm
                                   font-base"
                        >
                            ${match.duration}
                        </div>
                    </div>

                    <!-- Date/Time -->
                    <div
                        class="hidden sm:block
                               text-center
                               w-20
                               flex-shrink-0"
                        >

                        <div
                            class="text-xs
                                   text-gray-400
                                   mb-1"
                        >
                            Date/Time
                        </div>

                        <div
                            class="text-xs
                                   font-base"
                        >
                            ${formatMatchStartTime(match.start_time)}
                        </div>

                    </div>

                </div>

            `;
        });


        loading.classList.add("hidden");

        container.classList.remove("hidden");


    } catch (err) {

        console.error(
            "Recent Dota matches:",
            err
        );

        loading.classList.add("hidden");

        error.classList.remove("hidden");

    }
}

document.addEventListener(
    "DOMContentLoaded",
    loadRecentDotaMatches
);

function getHeroImageName(name) {

    return name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

}