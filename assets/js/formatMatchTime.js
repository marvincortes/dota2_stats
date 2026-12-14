function formatMatchTime(timestamp) {

    const date = new Date(timestamp * 1000);

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const year = date.getFullYear();

    const hours = String(
        date.getHours()
    ).padStart(2, "0");

    const minutes = String(
        date.getMinutes()
    ).padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}`;
}


function formatMatchStartTime(timestamp) {
    const date = new Date(timestamp * 1000);

    return date.toLocaleString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

