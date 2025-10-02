document.addEventListener("DOMContentLoaded", () => {
  const imageContainer = document.getElementById("image-container");
  const uploadedImage = document.getElementById("uploaded-image");
  const polygonOverlay = document.getElementById("polygon-overlay");
  const fileInput = document.getElementById("file-input");
  const urlInput = document.getElementById("url-input");
  const loadButton = document.getElementById("load-button");
  const resetBtn = document.getElementById("reset-btn");
  const coordinatesJson = document.getElementById("coordinates-json");

  let points = [];

  function updateCoordinatesDisplay() {
    const relativePoints = points.map((point) => ({
      x: point.x / uploadedImage.width,
      y: point.y / uploadedImage.height,
    }));

    coordinatesJson.textContent = JSON.stringify(
      { region_coordinates: relativePoints },
      null,
      2,
    );
  }

  function clearPoints() {
    points = [];
    coordinatesJson.textContent = "No points yet.";
    const context = polygonOverlay.getContext("2d");
    context.clearRect(0, 0, polygonOverlay.width, polygonOverlay.height);
  }

  function drawPolygon() {
    if (points.length < 3) return;

    const context = polygonOverlay.getContext("2d");
    context.clearRect(0, 0, polygonOverlay.width, polygonOverlay.height);
    context.fillStyle = "rgba(255, 0, 0, 0.3)";

    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.forEach((point) => {
      context.lineTo(point.x, point.y);
    });
    context.closePath();
    context.fill();
  }

  function handleImageClick(event) {
    const rect = uploadedImage.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const point = { x, y };

    points.push(point);

    const dot = document.createElement("div");
    dot.classList.add("dot");
    dot.style.left = `${point.x - 4}px`;
    dot.style.top = `${point.y - 4}px`;
    imageContainer.appendChild(dot);

    if (points.length >= 3) {
      drawPolygon();
    }

    updateCoordinatesDisplay();
  }

  uploadedImage.addEventListener("click", handleImageClick);

  resetBtn.addEventListener("click", () => {
    // Remove all dot elements
    const dots = document.querySelectorAll(".dot");
    dots.forEach((dot) => dot.remove());

    clearPoints();
  });

  fileInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        loadImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  });

  loadButton.addEventListener("click", () => {
    const url = urlInput.value;
    if (url) {
      loadImage(url);
    }
  });

  function loadImage(url) {
    uploadedImage.src = url;
    uploadedImage.onload = () => {
      polygonOverlay.width = uploadedImage.width;
      polygonOverlay.height = uploadedImage.height;
      clearPoints();
    };
  }

  // Example URL load
  // loadImage('https://example.com/path/to/image.jpg');
});
