const mapBox = document.getElementById("map");

if (typeof mapboxgl === "undefined") {
    mapBox.textContent = "Mapbox library load nahi hui";
} else if (!mapToken) {
    mapBox.textContent = "MAP_TOKEN khali hai";
} else {
    mapboxgl.accessToken = mapToken;

    const map = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v12",
        center: coordinates,
        zoom: 9,
    });

    map.on("error", (e) => {
        console.error(e.error);
        alert("Map error: " + e.error.message);
    });

    const popup = new mapboxgl.Popup({ offset: 25 })
        .setHTML("<p>Exact location provided after booking!</p>");

    new mapboxgl.Marker({ color: "red" })
        .setLngLat(coordinates)
        .setPopup(popup)
        .addTo(map);
}