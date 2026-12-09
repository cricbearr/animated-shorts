const { createCanvas } = require("@napi-rs/canvas");
globalThis.document = { createElement: (t) => { if (t !== "canvas") throw new Error(t); return createCanvas(2, 2); } };
globalThis.window = globalThis;
