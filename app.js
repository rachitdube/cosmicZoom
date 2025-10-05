// Application Data
const datasets = [
  {
    id: "earth_modis",
    name: "Earth - MODIS True Color",
    category: "Earth Observation",
    sensor: "MODIS/Aqua",
    resolution: "250m",
    date: "2024-10-01",
    description: "True color composite of Earth from MODIS sensor",
    imageUrl:
      "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=2000&h=1500&fit=crop&auto=format",
  },
  {
    id: "hubble_andromeda",
    name: "Hubble - Andromeda Galaxy",
    category: "Deep Space",
    sensor: "HST",
    resolution: "0.04 arcsec",
    date: "2024-08-20",
    description: "Composite image of Andromeda Galaxy from Hubble",
    imageUrl:
      "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=2000&h=1500&fit=crop&auto=format",
  },
];

const layers = [
  {
    id: "true_color",
    name: "True Color",
    description: "Natural color composite using visible light bands",
    enabled: true,
  },
  {
    id: "infrared",
    name: "Infrared",
    description: "False color infrared composite",
    enabled: false,
  },
  {
    id: "thermal",
    name: "Thermal",
    description: "Thermal infrared showing temperature variations",
    enabled: false,
  },
];

const sampleCoordinates = [
  {
    name: "Grand Canyon",
    lat: 36.1069,
    lng: -112.1129,
    zoom: 10,
  },
  {
    name: "Mount Everest",
    lat: 27.9881,
    lng: 86.925,
    zoom: 12,
  },
  {
    name: "Great Barrier Reef",
    lat: -18.2871,
    lng: 147.6992,
    zoom: 8,
  },
];

// Application State
let appState = {
  currentDataset: null,
  currentTool: null,
  zoom: 1,
  pan: { x: 0, y: 0 },
  isDragging: false,
  lastMousePos: { x: 0, y: 0 },
  annotations: [],
  compareMode: false,
  fullscreenMode: false,
};

// DOM Elements
const elements = {
  // Control Panel
  controlPanel: document.getElementById("controlPanel"),
  panelToggle: document.getElementById("panelToggle"),
  datasetSelect: document.getElementById("datasetSelect"),
  layerControls: document.getElementById("layerControls"),
  quickLocationSelect: document.getElementById("quickLocationSelect"),

  // Custom Image
  imageUrlInput: document.getElementById("imageUrlInput"),
  loadImageBtn: document.getElementById("loadImageBtn"),

  // Navigation
  latInput: document.getElementById("latInput"),
  lngInput: document.getElementById("lngInput"),
  navigateBtn: document.getElementById("navigateBtn"),
  featureSearch: document.getElementById("featureSearch"),
  searchBtn: document.getElementById("searchBtn"),

  // Dataset Info
  sensorInfo: document.getElementById("sensorInfo"),
  resolutionInfo: document.getElementById("resolutionInfo"),
  dateInfo: document.getElementById("dateInfo"),

  // Viewer
  imageViewer: document.getElementById("imageViewer"),
  imageContainer: document.getElementById("imageContainer"),
  mainImage: document.getElementById("mainImage"),
  compareContainer: document.getElementById("compareContainer"),
  compareImage: document.getElementById("compareImage"),

  // Zoom Controls
  zoomInBtn: document.getElementById("zoomInBtn"),
  zoomOutBtn: document.getElementById("zoomOutBtn"),
  resetZoomBtn: document.getElementById("resetZoomBtn"),
  zoomLevel: document.getElementById("zoomLevel"),

  // Tools
  toolBtns: document.querySelectorAll(".tool-btn"),
  measureTool: document.getElementById("measureTool"),
  annotationTool: document.getElementById("annotationTool"),
  pixelTool: document.getElementById("pixelTool"),

  // Export
  exportGeoJSON: document.getElementById("exportGeoJSON"),
  exportPNG: document.getElementById("exportPNG"),

  // Header Controls
  fullscreenBtn: document.getElementById("fullscreenBtn"),
  compareBtn: document.getElementById("compareBtn"),

  // Coordinate Display
  mouseCoordinates: document.getElementById("mouseCoordinates"),

  // Modals
  pixelInfoModal: document.getElementById("pixelInfoModal"),
  architectureModal: document.getElementById("architectureModal"),
  architectureImg: document.getElementById("architectureImg"),

  // Loading & Toast
  loadingIndicator: document.getElementById("loadingIndicator"),
  toastContainer: document.getElementById("toastContainer"),

  // Annotations
  annotationsOverlay: document.getElementById("annotationsOverlay"),
};

// Initialize Application
function initializeApp() {
  setupDatasetSelect();
  setupLayerControls();
  setupQuickLocations();
  setupEventListeners();
  setupTouchSupport();

  // Load default dataset
  if (datasets.length > 0) {
    loadDataset(datasets[0].id);
  }

  showToast("CosmicZoom initialized successfully!", "success");
}

// Setup Functions
function setupDatasetSelect() {
  datasets.forEach((dataset) => {
    const option = document.createElement("option");
    option.value = dataset.id;
    option.textContent = dataset.name;
    elements.datasetSelect.appendChild(option);
  });
}

function setupLayerControls() {
  elements.layerControls.innerHTML = "";
  layers.forEach((layer) => {
    const layerDiv = document.createElement("div");
    layerDiv.className = "layer-toggle";
    layerDiv.innerHTML = `
            <label for="layer-${layer.id}">${layer.name}</label>
            <div class="layer-switch ${layer.enabled ? "active" : ""}" 
                 data-layer="${layer.id}"
                 title="${layer.description}">
            </div>
        `;
    elements.layerControls.appendChild(layerDiv);
  });
}

function setupQuickLocations() {
  sampleCoordinates.forEach((coord) => {
    const option = document.createElement("option");
    option.value = JSON.stringify(coord);
    option.textContent = coord.name;
    elements.quickLocationSelect.appendChild(option);
  });
}

function setupEventListeners() {
  // Control Panel
  elements.panelToggle.addEventListener("click", toggleControlPanel);
  elements.datasetSelect.addEventListener("change", handleDatasetChange);
  elements.navigateBtn.addEventListener("click", navigateToCoordinates);
  elements.searchBtn.addEventListener("click", handleFeatureSearch);
  elements.featureSearch.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      handleFeatureSearch();
    }
  });
  elements.quickLocationSelect.addEventListener("change", handleQuickLocation);

  // Custom Image
  elements.loadImageBtn.addEventListener("click", handleCustomImageLoad);
  elements.imageUrlInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleCustomImageLoad();
  });
  elements.imageUrlInput.addEventListener("paste", (e) => {
    // Small delay to allow paste to complete, then auto-load if it looks like a valid URL
    setTimeout(() => {
      const pastedText = elements.imageUrlInput.value.trim();
      if (
        pastedText &&
        (pastedText.startsWith("http://") || pastedText.startsWith("https://"))
      ) {
        showToast("Image URL detected, loading...", "info");
        setTimeout(() => handleCustomImageLoad(), 500);
      }
    }, 100);
  });

  // Layer Controls
  elements.layerControls.addEventListener("click", handleLayerToggle);

  // Zoom Controls
  elements.zoomInBtn.addEventListener("click", () => adjustZoom(1.2));
  elements.zoomOutBtn.addEventListener("click", () => adjustZoom(0.8));
  elements.resetZoomBtn.addEventListener("click", resetView);

  // Tool Controls
  elements.toolBtns.forEach((btn) => {
    btn.addEventListener("click", handleToolSelection);
  });

  // Export Controls
  elements.exportGeoJSON.addEventListener("click", () => exportData("geojson"));
  elements.exportPNG.addEventListener("click", () => exportData("png"));

  // Header Controls
  elements.fullscreenBtn.addEventListener("click", toggleFullscreen);
  elements.compareBtn.addEventListener("click", toggleCompareMode);

  // Viewer Interactions
  elements.imageViewer.addEventListener("mousedown", handleMouseDown);
  elements.imageViewer.addEventListener("mousemove", handleMouseMove);
  elements.imageViewer.addEventListener("mouseup", handleMouseUp);
  elements.imageViewer.addEventListener("wheel", handleWheel);
  elements.imageViewer.addEventListener("click", handleViewerClick);

  // Annotation removal using event delegation
  elements.annotationsOverlay.addEventListener("click", (e) => {
    if (e.target.classList.contains("remove-annotation-btn")) {
      e.stopPropagation();
      const annotationId = parseInt(e.target.dataset.annotationId);
      removeAnnotation(annotationId);
    }
  });

  // Modal Controls
  document.querySelectorAll(".modal-close").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(e);
    });
  });

  // Architecture Image
  elements.architectureImg.addEventListener("click", () => {
    openModal("architectureModal");
  });

  // Window Events
  window.addEventListener("resize", handleResize);
  document.addEventListener("keydown", handleKeydown);
}

function setupTouchSupport() {
  let touchStartDistance = 0;
  let touchStartZoom = 1;

  elements.imageViewer.addEventListener("touchstart", (e) => {
    e.preventDefault();

    if (e.touches.length === 1) {
      // Single touch - pan
      const touch = e.touches[0];
      appState.lastMousePos = {
        x: touch.clientX,
        y: touch.clientY,
      };
      appState.isDragging = true;
    } else if (e.touches.length === 2) {
      // Multi-touch - zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      touchStartDistance = Math.hypot(
        touch1.clientX - touch2.clientX,
        touch1.clientY - touch2.clientY
      );
      touchStartZoom = appState.zoom;
    }
  });

  elements.imageViewer.addEventListener("touchmove", (e) => {
    e.preventDefault();

    if (e.touches.length === 1 && appState.isDragging) {
      // Single touch - pan
      const touch = e.touches[0];
      const deltaX = touch.clientX - appState.lastMousePos.x;
      const deltaY = touch.clientY - appState.lastMousePos.y;

      updatePan(deltaX, deltaY);

      appState.lastMousePos = {
        x: touch.clientX,
        y: touch.clientY,
      };
    } else if (e.touches.length === 2) {
      // Multi-touch - zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const currentDistance = Math.hypot(
        touch1.clientX - touch2.clientX,
        touch1.clientY - touch2.clientY
      );

      const scale = currentDistance / touchStartDistance;
      appState.zoom = Math.max(0.5, Math.min(10, touchStartZoom * scale));
      updateImageTransform();
      updateZoomLevel();
    }
  });

  elements.imageViewer.addEventListener("touchend", (e) => {
    e.preventDefault();
    appState.isDragging = false;
  });
}

// Dataset Management
function loadDataset(datasetId) {
  const dataset = datasets.find((d) => d.id === datasetId);
  if (!dataset) return;

  showLoading(true);
  appState.currentDataset = dataset;

  // Update dataset info immediately
  elements.sensorInfo.textContent = dataset.sensor;
  elements.resolutionInfo.textContent = dataset.resolution;
  elements.dateInfo.textContent = dataset.date;

  // Update dropdown selection
  elements.datasetSelect.value = datasetId;

  // Load images directly without preloading to avoid CORS issues
  try {
    elements.mainImage.src = dataset.imageUrl;
    elements.compareImage.src = dataset.imageUrl;

    // Set up load event handlers
    const handleImageLoad = () => {
      showLoading(false);
      resetView();
      showToast(`Loaded ${dataset.name}`, "success");

      // Remove event listeners to prevent memory leaks
      elements.mainImage.removeEventListener("load", handleImageLoad);
      elements.mainImage.removeEventListener("error", handleImageError);
    };

    const handleImageError = () => {
      showLoading(false);
      showToast(`Error loading ${dataset.name} - using fallback`, "error");

      // Use a solid color fallback
      elements.mainImage.style.background =
        "linear-gradient(45deg, #1a365d, #2d3748)";
      elements.compareImage.style.background =
        "linear-gradient(45deg, #1a365d, #2d3748)";

      // Remove event listeners
      elements.mainImage.removeEventListener("load", handleImageLoad);
      elements.mainImage.removeEventListener("error", handleImageError);
    };

    // Add event listeners
    elements.mainImage.addEventListener("load", handleImageLoad);
    elements.mainImage.addEventListener("error", handleImageError);

    // Force image load by setting src again if needed
    if (elements.mainImage.complete) {
      handleImageLoad();
    }
  } catch (error) {
    showLoading(false);
    showToast("Failed to load dataset", "error");
    console.error("Dataset loading error:", error);
  }
}

function handleDatasetChange() {
  const selectedId = elements.datasetSelect.value;
  if (selectedId) {
    loadDataset(selectedId);
  }
}

function handleCustomImageLoad() {
  const imageUrl = elements.imageUrlInput.value.trim();

  if (!imageUrl) {
    showToast("Please enter an image URL", "error");
    return;
  }

  // Basic URL validation
  try {
    new URL(imageUrl);
  } catch (e) {
    showToast("Please enter a valid URL", "error");
    return;
  }

  loadCustomImage(imageUrl);
}

function loadCustomImage(imageUrl) {
  showLoading(true);
  showToast("Loading custom image...", "info");

  // Create a new image to test if it loads
  const testImage = new Image();

  testImage.onload = function () {
    // Image loaded successfully
    elements.mainImage.src = imageUrl;
    elements.compareImage.src = imageUrl;

    // Clear dataset selection since we're using custom image
    elements.datasetSelect.value = "";

    // Update dataset info to show custom image info
    elements.sensorInfo.textContent = "Custom Image";
    elements.resolutionInfo.textContent = `${this.naturalWidth}x${this.naturalHeight}`;
    elements.dateInfo.textContent = new Date().toLocaleDateString();

    // Reset view to show the new image properly
    resetView();

    showLoading(false);
    showToast("Custom image loaded successfully!", "success");

    // Clear the input field
    elements.imageUrlInput.value = "";
  };

  testImage.onerror = function () {
    showLoading(false);

    // Provide more helpful error messages based on common issues
    let errorMessage = "Failed to load image. ";

    if (imageUrl.includes("drive.google.com")) {
      errorMessage +=
        "Google Drive links need to be direct image links. Try using a different image host.";
    } else if (imageUrl.includes("dropbox.com") && !imageUrl.includes("dl=1")) {
      errorMessage += "Dropbox links need 'dl=1' parameter for direct access.";
    } else if (!imageUrl.match(/\.(jpg|jpeg|png|gif|webp|bmp|svg)(\?|$)/i)) {
      errorMessage += "Make sure the URL points directly to an image file.";
    } else {
      errorMessage +=
        "Please check the URL and try again. The image may not allow cross-origin access.";
    }

    showToast(errorMessage, "error");
  };

  // Set crossOrigin to handle CORS issues when possible
  testImage.crossOrigin = "anonymous";
  testImage.src = imageUrl;
}

// Layer Management
function handleLayerToggle(e) {
  const layerSwitch = e.target.closest(".layer-switch");
  if (!layerSwitch) return;

  const layerId = layerSwitch.dataset.layer;
  const layer = layers.find((l) => l.id === layerId);

  if (layer) {
    // First disable all layers
    layers.forEach((l) => (l.enabled = false));
    document
      .querySelectorAll(".layer-switch")
      .forEach((sw) => sw.classList.remove("active"));

    // Then enable the clicked layer
    layer.enabled = true;
    layerSwitch.classList.add("active");

    // Apply layer effects
    applyLayerEffects();
    showToast(`${layer.name} layer activated`, "info");
  }
}

function applyLayerEffects() {
  const activeLayer = layers.find((l) => l.enabled);
  if (!activeLayer) return;

  let filter = "";

  switch (activeLayer.id) {
    case "true_color":
      filter = "none";
      break;
    case "infrared":
      filter = "hue-rotate(180deg) saturate(1.5) contrast(1.2)";
      break;
    case "thermal":
      filter = "sepia(1) hue-rotate(300deg) saturate(2) contrast(1.3)";
      break;
  }

  elements.mainImage.style.filter = filter;
  elements.compareImage.style.filter = filter;
}

// Navigation Functions
function navigateToCoordinates() {
  const lat = parseFloat(elements.latInput.value);
  const lng = parseFloat(elements.lngInput.value);

  if (isNaN(lat) || isNaN(lng)) {
    showToast("Please enter valid coordinates", "error");
    return;
  }

  if (lat < -90 || lat > 90) {
    showToast("Latitude must be between -90 and 90", "error");
    return;
  }

  if (lng < -180 || lng > 180) {
    showToast("Longitude must be between -180 and 180", "error");
    return;
  }

  // Simulate navigation to coordinates
  showToast(`Navigating to ${lat.toFixed(4)}, ${lng.toFixed(4)}`, "info");

  // Reset view and add slight zoom for better visualization
  resetView();
  setTimeout(() => adjustZoom(1.5), 300);
}

function handleQuickLocation() {
  const selectedValue = elements.quickLocationSelect.value;
  if (!selectedValue) return;

  try {
    const location = JSON.parse(selectedValue);
    elements.latInput.value = location.lat;
    elements.lngInput.value = location.lng;

    // Auto-navigate to the location
    navigateToCoordinates();

    // Apply the zoom level from the location data
    setTimeout(() => {
      appState.zoom = location.zoom / 10; // Scale down for our zoom system
      updateImageTransform();
      updateZoomLevel();
    }, 500);
  } catch (e) {
    showToast("Error parsing location data", "error");
  }
}

async function handleFeatureSearch() {
  const searchTerm = elements.featureSearch.value.trim();
  if (!searchTerm) {
    showToast("Please enter a search term", "error");
    return;
  }

  showLoading(true);

  try {
    // NASA Images and Video Library API
    const response = await fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(
        searchTerm
      )}&media_type=image`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    showLoading(false);

    if (
      data.collection &&
      data.collection.items &&
      data.collection.items.length > 0
    ) {
      showSearchResults(data.collection.items, searchTerm);
    } else {
      showToast(`No images found for "${searchTerm}"`, "info");
    }
  } catch (error) {
    showLoading(false);
    console.error("NASA API Error:", error);
    showToast("Error searching NASA database. Please try again.", "error");
  }
}

// Zoom and Pan Functions
function adjustZoom(factor) {
  appState.zoom = Math.max(0.5, Math.min(10, appState.zoom * factor));
  updateImageTransform();
  updateZoomLevel();
}

function updatePan(deltaX, deltaY) {
  appState.pan.x += deltaX;
  appState.pan.y += deltaY;
  updateImageTransform();
}

function updateImageTransform() {
  const transform = `translate(${appState.pan.x}px, ${appState.pan.y}px) scale(${appState.zoom})`;
  elements.imageContainer.style.transform = transform;

  // Update annotation positions when transform changes
  updateAnnotationPositions();
}

function updateZoomLevel() {
  const percentage = Math.round(appState.zoom * 100);
  elements.zoomLevel.textContent = `${percentage}%`;
}

function resetView() {
  appState.zoom = 1;
  appState.pan = { x: 0, y: 0 };
  updateImageTransform();
  updateZoomLevel();
}

// Mouse and Interaction Handlers
function handleMouseDown(e) {
  if (e.button !== 0) return; // Only left mouse button

  appState.isDragging = true;
  appState.lastMousePos = { x: e.clientX, y: e.clientY };
  elements.imageViewer.classList.add("dragging");
  e.preventDefault();
}

function handleMouseMove(e) {
  // Update coordinate display
  updateCoordinateDisplay(e);

  if (appState.isDragging) {
    const deltaX = e.clientX - appState.lastMousePos.x;
    const deltaY = e.clientY - appState.lastMousePos.y;

    updatePan(deltaX, deltaY);

    appState.lastMousePos = { x: e.clientX, y: e.clientY };
  }
}

function handleMouseUp() {
  appState.isDragging = false;
  elements.imageViewer.classList.remove("dragging");
}

function handleWheel(e) {
  e.preventDefault();

  const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;

  // Get mouse position relative to image
  const rect = elements.imageViewer.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  // Calculate zoom origin offset
  const beforeZoom = appState.zoom;
  adjustZoom(zoomFactor);
  const afterZoom = appState.zoom;

  // Adjust pan to zoom toward mouse position
  const zoomRatio = afterZoom / beforeZoom;
  appState.pan.x = mouseX - (mouseX - appState.pan.x) * zoomRatio;
  appState.pan.y = mouseY - (mouseY - appState.pan.y) * zoomRatio;

  updateImageTransform();
}

function handleViewerClick(e) {
  if (appState.isDragging) return;

  const rect = elements.imageViewer.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;

  // Convert viewer coordinates to image coordinates accounting for zoom and pan
  const imageX = (clickX - appState.pan.x) / appState.zoom;
  const imageY = (clickY - appState.pan.y) / appState.zoom;

  switch (appState.currentTool) {
    case "pixel":
      showPixelInfo(clickX, clickY);
      break;
    case "annotate":
      addAnnotation(imageX, imageY);
      break;
    case "measure":
      addMeasurePoint(clickX, clickY);
      break;
  }
}

function updateCoordinateDisplay(e) {
  const rect = elements.imageViewer.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 360 - 180;
  const y = 90 - ((e.clientY - rect.top) / rect.height) * 180;

  elements.mouseCoordinates.textContent = `Lat: ${y.toFixed(
    4
  )}, Lng: ${x.toFixed(4)}`;
}

// Tool Functions
function handleToolSelection(e) {
  const toolBtn = e.currentTarget;
  const toolType = toolBtn.dataset.tool;

  // Toggle tool
  if (appState.currentTool === toolType) {
    appState.currentTool = null;
    toolBtn.classList.remove("active");
  } else {
    // Deactivate other tools
    elements.toolBtns.forEach((btn) => btn.classList.remove("active"));

    appState.currentTool = toolType;
    toolBtn.classList.add("active");
  }

  // Update cursor
  updateCursor();
  showToast(
    `${toolType.charAt(0).toUpperCase() + toolType.slice(1)} tool ${
      appState.currentTool ? "activated" : "deactivated"
    }`,
    "info"
  );
}

function updateCursor() {
  let cursor = "grab";

  switch (appState.currentTool) {
    case "pixel":
      cursor = "crosshair";
      break;
    case "annotate":
      cursor = "copy";
      break;
    case "measure":
      cursor = "crosshair";
      break;
    default:
      cursor = appState.isDragging ? "grabbing" : "grab";
  }

  elements.imageViewer.style.cursor = cursor;
}

function showPixelInfo(x, y) {
  // Simulate pixel data
  const lat = 90 - (y / elements.imageViewer.offsetHeight) * 180;
  const lng = (x / elements.imageViewer.offsetWidth) * 360 - 180;

  document.getElementById("pixelCoords").textContent = `${lat.toFixed(
    4
  )}, ${lng.toFixed(4)}`;
  document.getElementById("pixelRGB").textContent = `R:${Math.floor(
    Math.random() * 256
  )}, G:${Math.floor(Math.random() * 256)}, B:${Math.floor(
    Math.random() * 256
  )}`;
  document.getElementById("pixelElevation").textContent = `${Math.floor(
    Math.random() * 5000
  )}m`;
  document.getElementById("pixelTemp").textContent = `${(
    Math.random() * 40 -
    10
  ).toFixed(1)}°C`;

  openModal("pixelInfoModal");
}

function addAnnotation(x, y) {
  const annotation = {
    id: Date.now(),
    x: x,
    y: y,
    text: prompt("Enter annotation text:") || "New annotation",
  };

  appState.annotations.push(annotation);
  renderAnnotation(annotation);
  showToast("Annotation added", "success");
}

function renderAnnotation(annotation) {
  const marker = document.createElement("div");
  marker.className = "annotation-marker";

  // Convert image coordinates to viewer coordinates accounting for zoom and pan
  const viewerX = annotation.x * appState.zoom + appState.pan.x;
  const viewerY = annotation.y * appState.zoom + appState.pan.y;

  marker.style.left = `${viewerX}px`;
  marker.style.top = `${viewerY}px`;
  marker.title = annotation.text;
  marker.dataset.id = annotation.id;

  marker.addEventListener("click", (e) => {
    e.stopPropagation();
    showAnnotationPopup(annotation, e.target);
  });

  elements.annotationsOverlay.appendChild(marker);
}

function updateAnnotationPositions() {
  // Update positions of all existing annotation markers
  const markers =
    elements.annotationsOverlay.querySelectorAll(".annotation-marker");
  markers.forEach((marker) => {
    const annotationId = parseInt(marker.dataset.id);
    const annotation = appState.annotations.find((a) => a.id === annotationId);

    if (annotation) {
      // Convert image coordinates to viewer coordinates accounting for zoom and pan
      const viewerX = annotation.x * appState.zoom + appState.pan.x;
      const viewerY = annotation.y * appState.zoom + appState.pan.y;

      marker.style.left = `${viewerX}px`;
      marker.style.top = `${viewerY}px`;
    }
  });
}

function clearAllAnnotations() {
  // Clear all annotation markers and popups from the overlay
  elements.annotationsOverlay.innerHTML = "";
}

function renderAllAnnotations() {
  // Clear existing annotations and re-render all
  clearAllAnnotations();
  appState.annotations.forEach((annotation) => {
    renderAnnotation(annotation);
  });
}

function showAnnotationPopup(annotation, marker) {
  // Remove existing popups
  document
    .querySelectorAll(".annotation-popup")
    .forEach((popup) => popup.remove());

  const popup = document.createElement("div");
  popup.className = "annotation-popup";
  popup.innerHTML = `
        <div>${annotation.text}</div>
        <button class="remove-annotation-btn" data-annotation-id="${annotation.id}" style="margin-top: 8px; background: var(--color-error); color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;">Remove</button>
    `;

  // Convert image coordinates to viewer coordinates for popup positioning
  const viewerX = annotation.x * appState.zoom + appState.pan.x;
  const viewerY = annotation.y * appState.zoom + appState.pan.y;

  popup.style.left = `${viewerX + 15}px`;
  popup.style.top = `${viewerY - 10}px`;

  elements.annotationsOverlay.appendChild(popup);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (popup.parentNode) {
      popup.remove();
    }
  }, 5000);
}

function removeAnnotation(id) {
  appState.annotations = appState.annotations.filter((a) => a.id !== id);
  const marker = document.querySelector(`[data-id="${id}"]`);
  if (marker) marker.remove();
  document
    .querySelectorAll(".annotation-popup")
    .forEach((popup) => popup.remove());
  showToast("Annotation removed", "info");
}

function addMeasurePoint(x, y) {
  showToast(`Measure point added at ${x}, ${y}`, "info");
  // Simplified measurement - in real app would calculate distances
}

// Export Functions
function exportData(format) {
  showLoading(true);

  setTimeout(() => {
    showLoading(false);

    if (format === "geojson") {
      const geoJSON = {
        type: "FeatureCollection",
        features: appState.annotations.map((annotation) => ({
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: [
              (annotation.x / elements.imageViewer.offsetWidth) * 360 - 180,
              90 - (annotation.y / elements.imageViewer.offsetHeight) * 180,
            ],
          },
          properties: {
            text: annotation.text,
            timestamp: new Date().toISOString(),
          },
        })),
      };

      const blob = new Blob([JSON.stringify(geoJSON, null, 2)], {
        type: "application/json",
      });
      downloadBlob(blob, "annotations.geojson");
    } else if (format === "png") {
      // Simulate PNG export
      showToast("PNG export functionality would capture current view", "info");
    }
  }, 1000);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Exported ${filename}`, "success");
}

// UI Control Functions
function toggleControlPanel() {
  elements.controlPanel.classList.toggle("collapsed");
}

function toggleCompareMode() {
  appState.compareMode = !appState.compareMode;
  elements.compareContainer.classList.toggle("hidden", !appState.compareMode);
  document
    .querySelector(".main-layout")
    .classList.toggle("compare-mode", appState.compareMode);

  elements.compareBtn.innerHTML = appState.compareMode
    ? "<span>🔍</span> Single View"
    : "<span>⚖️</span> Compare";
  showToast(
    `Compare mode ${appState.compareMode ? "enabled" : "disabled"}`,
    "info"
  );
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {
      showToast("Fullscreen not supported", "error");
    });
  } else {
    document.exitFullscreen();
  }
}

// Modal Functions
function showSearchResults(items, searchTerm) {
  // Create search results modal if it doesn't exist
  let modal = document.getElementById("searchResultsModal");
  if (!modal) {
    modal = createSearchResultsModal();
    document.body.appendChild(modal);
  }

  const resultsContainer = modal.querySelector(".search-results-container");
  resultsContainer.innerHTML = "";

  // Show first 12 results
  const displayItems = items.slice(0, 12);

  displayItems.forEach((item) => {
    const data = item.data[0];
    const links = item.links;

    if (links && links.length > 0) {
      const imageUrl =
        links.find((link) => link.render === "image")?.href || links[0].href;

      const resultItem = document.createElement("div");
      resultItem.className = "search-result-item";
      resultItem.innerHTML = `
        <img src="${imageUrl}" alt="${
        data.title
      }" class="result-thumbnail" loading="lazy">
        <div class="result-info">
          <h4 class="result-title">${data.title}</h4>
          <p class="result-description">${(data.description || "").substring(
            0,
            100
          )}${
        data.description && data.description.length > 100 ? "..." : ""
      }</p>
          <div class="result-meta">
            <span class="result-date">${
              data.date_created
                ? new Date(data.date_created).toLocaleDateString()
                : "Unknown date"
            }</span>
            <span class="result-center">${data.center || "NASA"}</span>
            <span class="result-quality">🔍 High-Res</span>
          </div>
        </div>
      `;

      resultItem.addEventListener("click", () => {
        loadHighResNASAImage(data.nasa_id, data.title, data.description);
        closeModal({ target: modal });
      });

      resultsContainer.appendChild(resultItem);
    }
  });

  modal.querySelector(
    ".modal-header h3"
  ).textContent = `Search Results for "${searchTerm}" (${displayItems.length} of ${items.length})`;
  openModal("searchResultsModal");
}

function createSearchResultsModal() {
  const modal = document.createElement("div");
  modal.className = "modal hidden";
  modal.id = "searchResultsModal";
  modal.innerHTML = `
    <div class="modal-content modal-large">
      <div class="modal-header">
        <h3>Search Results</h3>
        <button class="modal-close" data-modal="searchResultsModal">&times;</button>
      </div>
      <div class="modal-body">
        <div class="search-results-container"></div>
      </div>
    </div>
  `;

  // Add click event for close button
  modal.querySelector(".modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal(e);
  });

  return modal;
}

async function loadHighResNASAImage(nasaId, title, description) {
  showLoading(true);

  try {
    // Fetch the asset manifest to get high-resolution image URLs
    const response = await fetch(`https://images-api.nasa.gov/asset/${nasaId}`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const assetData = await response.json();

    if (
      assetData.collection &&
      assetData.collection.items &&
      assetData.collection.items.length > 0
    ) {
      const items = assetData.collection.items;

      // Find the highest resolution image
      // NASA typically provides: ~thumb (thumbnail), ~medium, ~large, ~orig (original)
      const originalImage =
        items.find((item) => item.href.includes("~orig")) ||
        items.find((item) => item.href.includes("~large")) ||
        items.find((item) => item.href.includes("~medium")) ||
        items.find(
          (item) =>
            item.href.endsWith(".jpg") ||
            item.href.endsWith(".jpeg") ||
            item.href.endsWith(".png")
        );

      if (originalImage) {
        loadNASAImage(originalImage.href, title, description);
      } else {
        throw new Error("No suitable image found in asset manifest");
      }
    } else {
      throw new Error("No assets found for this image");
    }
  } catch (error) {
    showLoading(false);
    console.error("Error fetching high-res NASA image:", error);
    showToast(
      "Failed to load high-resolution image. Trying fallback...",
      "error"
    );

    // Fallback: try to construct the original image URL
    // NASA images often follow a pattern where we can guess the original URL
    const fallbackUrl = `https://images-assets.nasa.gov/image/${nasaId}/${nasaId}~orig.jpg`;
    loadNASAImage(fallbackUrl, title, description);
  }
}

function loadNASAImage(imageUrl, title, description) {
  showLoading(true);

  const img = new Image();
  img.onload = () => {
    elements.mainImage.src = imageUrl;
    elements.mainImage.alt = title;

    // Also update compare image
    elements.compareImage.src = imageUrl;
    elements.compareImage.alt = title;

    // Reset view to show the new image properly
    resetView();

    showLoading(false);
    showToast(`Loaded: ${title} (High Resolution)`, "success");

    // Update dataset info with NASA image details
    updateDatasetInfo({
      sensor: "NASA Image Library",
      resolution: "High Resolution",
      date: "NASA Archive",
      title: title,
      description: description,
    });
  };

  img.onerror = () => {
    showLoading(false);
    showToast("Failed to load NASA image", "error");
  };

  img.src = imageUrl;
}

function updateDatasetInfo(info) {
  if (elements.sensorInfo) elements.sensorInfo.textContent = info.sensor || "-";
  if (elements.resolutionInfo)
    elements.resolutionInfo.textContent = info.resolution || "-";
  if (elements.dateInfo) elements.dateInfo.textContent = info.date || "-";
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove("hidden");
  }
}

function closeModal(e) {
  const modal =
    e.target.closest(".modal") || document.querySelector(".modal:not(.hidden)");
  if (modal) {
    modal.classList.add("hidden");
  }
}

// Utility Functions
function showLoading(show) {
  elements.loadingIndicator.classList.toggle("hidden", !show);
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;

  elements.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function handleResize() {
  // Recalculate coordinate display and maintain zoom center
  updateImageTransform();
}

function handleKeydown(e) {
  switch (e.key) {
    case "Escape":
      if (appState.currentTool) {
        elements.toolBtns.forEach((btn) => btn.classList.remove("active"));
        appState.currentTool = null;
        updateCursor();
      }
      closeModal(e);
      break;
    case "+":
    case "=":
      adjustZoom(1.1);
      break;
    case "-":
      adjustZoom(0.9);
      break;
    case "0":
      resetView();
      break;
    case "f":
      if (e.ctrlKey) {
        e.preventDefault();
        elements.featureSearch.focus();
      }
      break;
  }
}

// Make removeAnnotation available globally for inline onclick
window.removeAnnotation = removeAnnotation;

// Initialize the application when DOM is loaded
document.addEventListener("DOMContentLoaded", initializeApp);
