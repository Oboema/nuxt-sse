<template>
  <div class="map-container">
    <ClientOnly>
      <div ref="mapContainer" class="map-view"></div>
      <template #fallback>
        <div class="loading">Initializing Map Engine...</div>
      </template>
    </ClientOnly>

    <div class="message-wrapper">
      <Transition name="slide-fade" mode="out-in">
        <button 
          v-if="!isExpanded" 
          key="minimized"
          class="icon-button" 
          @click="isExpanded = true"
          aria-label="Open messages"
        >
          <span>📩</span>
        </button>

        <div v-else key="expanded" class="expanded-list">
          <div class="list-header">
            <h3>Messages</h3>
            <button class="close-btn" @click="isExpanded = false">✕</button>
          </div>
          
          <div class="list-content">
            <div v-for="msg in messages" :key="msg.id" class="message-item">
              <strong>{{ msg.user }}:</strong> {{ msg.text }}
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';

const isExpanded = ref(false);

const messages = ref([
  { id: 1, user: 'User A', text: 'Where is the protest starting?' },
  { id: 2, user: 'User B', text: 'The Malieveld is quite busy right now.' },
  { id: 3, user: 'User C', text: 'Does anyone know if parking is available?' },
]);

const mapContainer = ref(null);
const map = ref(null);
onMounted(async () => {
// Inside your <script setup> in map-with-messages.vue
  if (process.client) {
    // 1. Dynamically import Leaflet and Geoman
    const L = await import('leaflet');
    await import('@geoman-io/leaflet-geoman-free');
    
    // 2. Import CSS
    import('leaflet/dist/leaflet.css');
    import('@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css');

    // 3. Initialize Map
    map.value = L.map(mapContainer.value).setView([52.018322, 4.706266], 13);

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

    // Message updates: Initialize the SSE connection
    const eventSource = new EventSource('/api/messages');
    eventSource.onmessage = (event) => {
      try {
        console.log('Received message from server: ' + event.data);
        const newMessage = JSON.parse(event.data);
        
        // Add the new message to the top of the list
        messages.value.unshift(newMessage);
        
        // Optional: Limit list to the last 50 messages to prevent memory issues
        if (messages.value.length > 50) {
          messages.value.pop();
        }
      } catch (err) {
        console.error("Error parsing SSE message:", err);
      }
    };
    eventSource.onerror = (err) => {
      console.error("EventSource failed:", err);
      eventSource.close();
    };
  }
});

const saveShape = async (geojsonData) => {
  try {
    const response = await $fetch('/api/message', {
      method: 'POST',
      body: { shape: geojsonData }
    });
    console.log('Server response:', response.message);
  } catch (err) {
    console.error('Failed to save shape:', err);
  }
};
</script>

<style scoped>
.map-container {
  position: relative;
  width: 100%;
  height: 900px;
  overflow: hidden;
  border: 1px solid #ddd;
}

.map-view {
  width: 100%;
  height: 100%;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.message-wrapper {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 1100;
}

/* Minimized Icon Style */
.icon-button {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #007bff;
  color: white;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
  font-size: 20px;
}

/* Expanded List Style */
.expanded-list {
  width: 300px;
  max-height: 400px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
}

.list-header {
  padding: 12px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 12px 12px 0 0;
}

.list-content {
  padding: 10px;
  overflow-y: auto;
}

.message-item {
  padding: 8px;
  border-bottom: 1px solid #f1f1f1;
  font-size: 14px;
}

.close-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 18px;
}

/* Transition Animations */
.slide-fade-enter-active, .slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from, .slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}
</style>