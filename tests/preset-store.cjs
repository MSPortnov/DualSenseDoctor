// Exercise the frontend store with a delayed Decky RPC and an existing saved game.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { test } = require("node:test");

test("retry a failed shared read before saving any game changes", async () => {
  const reads = [];
  const writes = [];
  const rpc = {
    load_data: () => new Promise((resolve, reject) => reads.push({ resolve, reject })),
    save_data: async (data) => { writes.push(structuredClone(data)); return true; },
  };
  const context = {
    exports: {}, console: { error() {} },
    require: (name) => name === "@decky/api" ? { callable: (key) => rpc[key] } : {},
  };
  const source = fs.readFileSync(path.join(__dirname, "../src/store.ts"), "utf8");
  vm.runInNewContext(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, context);
  const store = context.exports;
  const select = (data) => { store.ensureRecord(data, 2, "New game").selected = "native"; };
  const init = store.init();
  const failed = store.update(select);
  assert.equal(reads.length, 1);
  reads[0].reject(new Error("temporary read failure"));
  await init;
  assert.equal(await failed, false);
  assert.equal(writes.length, 0);
  const retry = store.update(select);
  reads[1].resolve({ version: 3, games: { "1": { appid: 1, name: "Old game", selected: "old" } } });
  assert.equal(await retry, true);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].games["1"].selected, "old");
  assert.equal(writes[0].games["2"].selected, "native");
});
