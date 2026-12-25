"use strict";
// Shared by the live page and the video page.

const $ = (id) => document.getElementById(id);
const WIDEST = 1280;
const CANNOT_PLAY = "This browser cannot play that video. iPhone videos often need Microsoft Edge, or the phone setting Camera, Formats, Most Compatible.";

function copyFrame(video) {
  const shrink = Math.min(1, WIDEST / Math.max(video.videoWidth, video.videoHeight));
  const still = document.createElement("canvas");
  still.width = Math.round(video.videoWidth * shrink); still.height = Math.round(video.videoHeight * shrink);
  still.getContext("2d").drawImage(video.picture || video, 0, 0, still.width, still.height);
  return still;
}
function asJpeg(still, quality = 0.9) {
  // Not toBlob: the browser puts that off while it is busy, sometimes for most of a second.
  const text = atob(still.toDataURL("image/jpeg", quality).split(",")[1]);
  return Uint8Array.from(text, (letter) => letter.charCodeAt(0));
}
function seek(video, at) { // true if the video really got there
  return new Promise((done) => {
    const end = (event) => { clearTimeout(limit); video.removeEventListener("seeked", end); done(Boolean(event)); };
    const limit = setTimeout(end, 5000);
    video.addEventListener("seeked", end); video.currentTime = at;
  });
}
function drawBoxes(pen, boxes, left, top, scale, big = 1) {
  pen.font = `600 ${14 * big}px 'Segoe UI',sans-serif`;
  for (const { box: [x1, y1, x2, y2], name, sure } of boxes) {
    const x = left + x1 * scale, y = top + y1 * scale, w = (x2 - x1) * scale, h = (y2 - y1) * scale;
    const colour = sure ? "#4fc98a" : "#ffb020";
    pen.lineWidth = 5 * big; pen.strokeStyle = "#0008"; pen.strokeRect(x, y, w, h);
    pen.lineWidth = 3 * big; pen.strokeStyle = colour; pen.strokeRect(x, y, w, h);
    if (h < 22 * big && !sure) continue; // names on tiny unsure boxes would cover the road
    const up = Math.max(17 * big, y - 2);
    pen.fillStyle = colour; pen.fillRect(x - 1, up - 16 * big, pen.measureText(name).width + 9, 17 * big);
    pen.fillStyle = "#101214"; pen.fillText(name, x + 3, up - 3 * big);
  }
}
