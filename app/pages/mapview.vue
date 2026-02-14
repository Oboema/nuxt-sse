<script setup>
import { onMounted, ref } from 'vue';

const mapContainer = ref(null);
const map = ref(null);
onMounted(async () => {
  if (process.client) {
    // 1. Dynamically import Leaflet and Geoman
    const L = await import('leaflet');
    await import('@geoman-io/leaflet-geoman-free');
    
    // 2. Import CSS
    import('leaflet/dist/leaflet.css');
    import('@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css');

    // 3. Initialize Map
    map.value = L.map(mapContainer.value).setView([51.505, -0.09], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map.value);

    // 2. Fetch the saved shapes from our new API
    const savedShapes = await $fetch('/api/get-shapes');

    // 3. Add saved shapes to the map
    if (savedShapes.length > 0) {
      savedShapes.forEach(shapeData => {
        // L.geoJSON turns the raw data back into clickable Leaflet layers
        const layer = L.geoJSON(shapeData).addTo(map.value);
        
        // Optional: Make the reloaded shapes editable by Geoman
        layer.on('click', () => {
          layer.pm.enable();
        });
      });
    }

    // 4. Add Geoman Drawing Controls
    map.value.pm.addControls({
      position: 'topleft', // This puts the toolbar on the left
      drawMarker: true,
      drawPolyline: true,
      drawRectangle: true,
      drawPolygon: true,
      drawCircle: true,
      editMode: true,
      dragMode: true,
      removalMode: true,
    });

    // 5. Listen for when something is drawn
    map.value.on('pm:create', (e) => {
      const layer = e.layer;
      const geojsonData = e.layer.toGeoJSON();
      console.log('New shape created:', geojsonData);
      saveShape(geojsonData);
    });
  }
});

const saveShape = async (geojsonData) => {
  try {
    const response = await $fetch('/api/save-shape', {
      method: 'POST',
      body: { shape: geojsonData }
    });
    console.log('Server response:', response.message);
  } catch (err) {
    console.error('Failed to save shape:', err);
  }
};
</script>

<template>
  <div class="page-container">
    <h2>Map Editor</h2>
    <ClientOnly>
      <div ref="mapContainer" class="map-view"></div>
      <template #fallback>
        <div class="loading">Initializing Map Engine...</div>
      </template>
    </ClientOnly>
  </div>
</template>

<style scoped>
.map-view {
  height: 600px;
  width: 100%;
  border: 2px solid #333;
  border-radius: 8px;
}
.page-container {
  padding: 20px;
}
</style>