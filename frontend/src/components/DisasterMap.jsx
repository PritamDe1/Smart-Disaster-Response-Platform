import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import L from "leaflet";

// Fix Leaflet marker icons
const markerIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const DisasterMap = () => {
  const position = [22.5726, 88.3639];

  return (
    <div className="map-card">
      <div className="map-header">
        <div>
          <h2>Live Disaster Map</h2>
          <p>Real-time incident monitoring</p>
        </div>

        <span className="live-status">
          <span className="live-dot"></span>
          LIVE
        </span>
      </div>

      <div className="map-container">
        <MapContainer
          center={position}
          zoom={12}
          scrollWheelZoom={true}
          style={{
            height: "500px",
            width: "100%",
          }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          <Marker position={position} icon={markerIcon}>
            <Popup>
              <strong>Disaster Response Center</strong>
              <br />
              Kolkata, West Bengal
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
};

export default DisasterMap;