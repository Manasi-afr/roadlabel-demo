// Runs the model away from the page, so that the page stays usable. Nothing is sent anywhere.
import * as ort from "./ort.wasm.min.mjs";
import { judge } from "./judge.js";

let ready, waiting = null, busy = false;

async function fetchPart(name, onBytes) {
  const reply = await fetch(name);
  if (!reply.ok) throw new Error("download");
  const parts = [], reader = reply.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); onBytes(value.length);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

async function load() {
  let rules, engine, model;
  try {
    rules = await (await fetch("rules.json", { cache: "no-cache" })).json();
    let bytes = 0;
    const more = (n) => { bytes += n; postMessage({ step: "download", share: Math.min(1, bytes / rules.bytes) }); };
    [engine, model] = await Promise.all([fetchPart("ort-wasm-simd-threaded.wasm", more), fetchPart(rules.model, more)]);
  } catch { throw new Error("The tool could not be downloaded. Check the internet connection and try again."); }
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = new URL("./", self.location.href).href;
  ort.env.wasm.wasmBinary = engine.buffer;
  return { rules, session: await ort.InferenceSession.create(model, { executionProviders: ["wasm"] }) };
}

onmessage = async ({ data }) => {
  waiting = data; // a newer photo replaces one that has not started yet
  if (busy) return;
  busy = true;
  while (waiting) await look();
  busy = false;
};

async function look() {
  let id = waiting.id;
  try {
    ready ??= load();
    const { rules, session } = await ready;
    const { pixels, width, height } = waiting;
    id = waiting.id; waiting = null;
    postMessage({ step: "look" });
    const began = performance.now();
    const out = await session.run({ photo: new ort.Tensor("uint8", new Uint8Array(pixels), [height, width, 4]) });
    const boxes = judge(out.logits.data, out.boxes.data, width, height, rules);
    postMessage({ step: "done", id, boxes, seconds: (performance.now() - began) / 1000 });
  } catch (error) {
    id = waiting?.id ?? id; ready = undefined; waiting = null; // the page waits for its newest photo
    const ours = error.message?.startsWith("The tool could not");
    postMessage({ step: "failed", id, text: ours ? error.message : "This phone or browser could not run the tool. It may not have enough memory. Try a laptop." });
  }
}
