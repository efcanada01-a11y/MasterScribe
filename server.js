const express = require("express");
const multer = require("multer");
const cors = require("cors");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");
const path = require("path");

ffmpeg.setFfmpegPath(ffmpegPath);

const app = express();

app.use(cors());
app.use(express.static("public"));

const upload = multer({
  dest: "uploads/",
});
function getPresetFilters(preset) {
  switch (preset) {
    case "podcast":
      return [
        "loudnorm=I=-16:TP=-1.5:LRA=7",

        "equalizer=f=150:t=q:w=1:g=-2",

        "equalizer=f=3000:t=q:w=1:g=3",

        "acompressor=threshold=-18dB:ratio=3",

        "alimiter=limit=0.95",
      ];

    case "pop":
      return [
        "loudnorm=I=-14:TP=-1.0:LRA=8",

        "equalizer=f=100:t=q:w=1:g=2",

        "equalizer=f=5000:t=q:w=1:g=2",

        "acompressor=threshold=-20dB:ratio=4",

        "alimiter=limit=0.95",
      ];

    case "hiphop":
      return [
        "loudnorm=I=-13:TP=-1.0:LRA=7",

        "equalizer=f=60:t=q:w=1:g=4",

        "equalizer=f=8000:t=q:w=1:g=2",

        "acompressor=threshold=-22dB:ratio=5",

        "alimiter=limit=0.95",
      ];

    case "edm":
      return [
        "loudnorm=I=-12:TP=-1.0:LRA=6",

        "equalizer=f=80:t=q:w=1:g=4",

        "equalizer=f=12000:t=q:w=1:g=3",

        "acompressor=threshold=-24dB:ratio=6",

        "alimiter=limit=0.95",
      ];

    case "acoustic":
      return [
        "loudnorm=I=-15:TP=-1.0:LRA=10",

        "equalizer=f=250:t=q:w=1:g=1",

        "equalizer=f=6000:t=q:w=1:g=2",

        "acompressor=threshold=-18dB:ratio=2",

        "alimiter=limit=0.95",
      ];

    default:
      return [
        "loudnorm=I=-14:TP=-1.0:LRA=11",

        "acompressor=threshold=-18dB:ratio=3",

        "equalizer=f=80:t=q:w=1:g=2",

        "equalizer=f=2500:t=q:w=1:g=2",

        "equalizer=f=12000:t=q:w=1:g=1.5",

        "stereotools=mlev=1.03",

        "alimiter=limit=0.95",
      ];
  }
}
app.post("/master", upload.single("audio"), (req, res) => {
  const inputPath = req.file.path;

  const outputPath = `outputs/mastered-${Date.now()}.mp3`;
  const preset = req.body.preset || "spotify";
  console.log("PRESET:", preset);
  ffmpeg(inputPath)
    .audioFilters(getPresetFilters(preset))

    .audioBitrate(320)

    .on("end", () => {
      res.download(outputPath);
    })

    .on("error", (err) => {
      console.log(err);

      res.status(500).send("Mastering failed");
    })

    .save(outputPath);
});

app.listen(5000, () => {
  console.log("Masterscribe Spotify Release Mode Running");
});
