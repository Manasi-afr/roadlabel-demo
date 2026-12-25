"use strict";
const canvas = $("screen"), pen = canvas.getContext("2d");
let worker = null, asked = 0, still = null, boxes = [];

function say(text, share = null) { $("say").textContent = text; $("progress").hidden = share === null; if (share !== null) $("progress").value = share; }
function fail(text) { $("error").textContent = text; $("error").hidden = !text; if (text) say(""); }

function start() {
  worker = new Worker("try-worker.js", { type: "module" });
  worker.onmessage = ({ data }) => {
    if (data.step === "download") say(`Getting the tool: ${Math.round(data.share * 100)}%. Only the first photo needs this.`, data.share);
    if (data.step === "look") say("Looking at your photo. This can take a few seconds...");
    if (data.id !== asked) return; // an older photo
    if (data.step === "failed") { fail(data.text); worker.terminate(); worker = null; }
    if (data.step === "done") { boxes = data.boxes; show(); say(`${count()} It took ${data.seconds.toFixed(1)} seconds on this device.`); }
  };
  worker.onerror = () => { fail("This browser is too old to run the tool. Try a newer browser or a laptop."); worker = null; };
}

const shown = () => boxes.filter((b) => b.sure || $("unsure").checked).sort((a, b) => a.sure - b.sure);
function count() {
  const counts = {};
  for (const b of shown()) counts[b.name] = (counts[b.name] || 0) + 1;
  const list = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, n]) => `${n} ${name}`).join(", ");
  return list ? `Found: ${list}.` : "It found nothing in this photo.";
}

function show() {
  if (!still) return;
  $("work").hidden = false;
  const width = $("stage").clientWidth, scale = Math.min(width / still.width, innerHeight * 0.8 / still.height), ratio = devicePixelRatio || 1;
  canvas.style.width = `${still.width * scale}px`; canvas.style.height = `${still.height * scale}px`;
  canvas.width = Math.round(still.width * scale * ratio); canvas.height = Math.round(still.height * scale * ratio);
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.drawImage(still, 0, 0, still.width * scale, still.height * scale);
  drawBoxes(pen, shown(), 0, 0, scale, width < 600 ? 0.75 : 1);
}

async function openPhoto(file) {
  if (!file) return;
  const mine = ++asked;
  let opened;
  fail("");
  try { opened = await createImageBitmap(file); } // turns phone photos the right way up
  catch { return mine === asked && fail(`This browser cannot open ${file.name}. iPhone photos may need the phone setting Camera, Formats, Most Compatible.`); }
  if (mine !== asked) return;
  still = copyFrame({ videoWidth: opened.width, videoHeight: opened.height, picture: opened }); opened.close();
  boxes = []; show(); say("Starting...");
  if (!worker) start();
  const { data, width, height } = still.getContext("2d").getImageData(0, 0, still.width, still.height);
  worker.postMessage({ id: mine, pixels: data.buffer, width, height }, [data.buffer]);
}

$("photo").addEventListener("change", () => { openPhoto($("photo").files[0]); $("photo").value = ""; });
$("unsure").addEventListener("change", () => { show(); if (boxes.length) say(count()); });
addEventListener("resize", show);
addEventListener("dragover", (e) => e.preventDefault());
addEventListener("drop", (e) => { e.preventDefault(); openPhoto(e.dataTransfer.files[0]); });
