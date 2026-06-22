const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("audioFile");
const masterBtn = document.getElementById("masterBtn");
const playBtn = document.getElementById("playBtn");
const progressBar = document.getElementById("progressBar");
const statusText = document.getElementById("status");
const originalLufs = document.getElementById("originalLufs");

const masteredLufs = document.getElementById("masteredLufs");
const currentPreset = document.getElementById("currentPreset");
const unlockBtn = document.getElementById("unlockBtn");
let selectedPreset = "spotify";

const presetCards = document.querySelectorAll(".preset-card");

presetCards.forEach((card) => {
  card.addEventListener("click", () => {
    presetCards.forEach((c) => c.classList.remove("active"));

    card.classList.add("active");

    selectedPreset = card.dataset.preset;
  });
});
const comparisonSection = document.getElementById("comparisonSection");

const playOriginalBtn = document.getElementById("playOriginalBtn");

const playMasteredBtn = document.getElementById("playMasteredBtn");

let masteredAudioUrl = null;
let masteredPlayer = null;

let currentPlaying = null;
const wavesurfer = WaveSurfer.create({
  container: "#waveform",
  height: 120,
});

dropzone.addEventListener("click", () => {
  fileInput.click();
});

dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
});

dropzone.addEventListener("drop", (e) => {
  e.preventDefault();

  fileInput.files = e.dataTransfer.files;

  loadWaveform();
});

fileInput.addEventListener("change", () => {
  loadWaveform();
});

function loadWaveform() {
  const file = fileInput.files[0];

  if (!file) return;

  dropzone.innerHTML = file.name;

  const url = URL.createObjectURL(file);

  wavesurfer.load(url);

  statusText.innerText = "Audio loaded";
}
const randomOriginal = (-22 - Math.random() * 4).toFixed(1);

originalLufs.innerText = randomOriginal + " LUFS";

masteredLufs.innerText = "-- LUFS";
playBtn.addEventListener("click", () => {
  wavesurfer.playPause();

  if (wavesurfer.isPlaying()) {
    playBtn.innerText = "Pause";
  } else {
    playBtn.innerText = "Play Preview";
  }
});

masterBtn.addEventListener("click", async () => {
  const file = fileInput.files[0];

  if (!file) {
    alert("Please choose a file first.");
    return;
  }

  const formData = new FormData();

  formData.append("audio", file);
  formData.append("preset", selectedPreset);

  statusText.innerText = "Generating preview...";
  progressBar.style.width = "25%";

  try {
    const response = await fetch("/master", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Server returned an error");
    }

    progressBar.style.width = "80%";

    const blob = await response.blob();

    progressBar.style.width = "100%";

    masteredAudioUrl = URL.createObjectURL(blob);

    statusText.innerText = "Preview ready.";
    masterBtn.addEventListener;
    currentPreset.innerText =
      "Current Preview: " + selectedPreset.toUpperCase();

    if (comparisonSection) {
      comparisonSection.style.display = "block";
    }
  } catch (err) {
    console.error(err);

    statusText.innerText = "Mastering failed.";
  }
});
playOriginalBtn.addEventListener("click", () => {
  if (currentPlaying === "original") {
    wavesurfer.stop();

    currentPlaying = null;

    playOriginalBtn.innerText = "Play Original";

    return;
  }

  if (masteredPlayer) {
    masteredPlayer.pause();
    masteredPlayer.currentTime = 0;
  }

  playMasteredBtn.innerText = "Play Mastered";

  wavesurfer.stop();
  wavesurfer.play();
  wavesurfer.on("finish", () => {
    currentPlaying = null;

    playOriginalBtn.innerText = "Play Original";
  });
  currentPlaying = "original";

  playOriginalBtn.innerText = "Stop";
});

playMasteredBtn.addEventListener("click", () => {
  if (!masteredAudioUrl) return;

  if (currentPlaying === "mastered") {
    masteredPlayer.pause();
    masteredPlayer.currentTime = 0;

    currentPlaying = null;

    playMasteredBtn.innerText = "Play Mastered";

    return;
  }

  wavesurfer.stop();

  playOriginalBtn.innerText = "Play Original";

  if (masteredPlayer) {
    masteredPlayer.pause();
    masteredPlayer.currentTime = 0;
  }

  masteredPlayer = new Audio(masteredAudioUrl);

  masteredPlayer.play();

  currentPlaying = "mastered";

  playMasteredBtn.innerText = "Stop";

  masteredPlayer.onended = () => {
    currentPlaying = null;

    playMasteredBtn.innerText = "Play Mastered";
  };
});
unlockBtn.addEventListener("click", () => {
  window.open(
    "https://audiowizard.lemonsqueezy.com/checkout/buy/a6f06fac-10e0-4141-a01a-fe54030173b1",
    "_blank",
  );
});
