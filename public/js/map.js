const mapBox = document.getElementById("map");

if (typeof mapboxgl === "undefined") {
    mapBox.textContent = "The Mapbox library did not load.";
} else if (!mapToken) {
    mapBox.textContent = "MAP_TOKEN is missing.";
} else {
    mapboxgl.accessToken = mapToken;

    const map = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v12",
        center: coordinates,
        zoom: 9,
    });

    map.addControl(new mapboxgl.NavigationControl());
    map.on("error", (e) => {
        console.error(e.error);
    });

    const popup = new mapboxgl.Popup({ offset: 25 })
        .setHTML("<p>Exact location provided after booking!</p>");

    new mapboxgl.Marker({ color: "red" })
        .setLngLat(coordinates)
        .setPopup(popup)
        .addTo(map);
}