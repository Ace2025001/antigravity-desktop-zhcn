import http from "node:http";
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
import { sha256Buffer } from "../src/lib/hash.mjs";
import {
  decodeEmbeddedUiEntry,
  fetchUiBundle,
  findEmbeddedUiEntries,
  loadCompatibleUiBundle,
} from "../src/lib/runtime-bundle.mjs";

const UI = Buffer.from(`'use strict';${"x".repeat(600_000)}"New Conversation""Automations""Plugins""Settings"`);

function zipEntry(name, content, { crc = crc32(content) } = {}) {
  const data = deflateRawSync(content);
  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50, 0);
  header.writeUInt16LE(8, 8);
  header.writeUInt32LE(crc, 14);
  header.writeUInt32LE(data.length, 18);
  header.writeUInt32LE(content.length, 22);
  header.writeUInt16LE(name.length, 26);
  return { bytes: Buffer.concat([header, Buffer.from(name), data]), data };
}

test("在二进制中定位唯一的 main.js 条目并通过校验", () => {
  const other = zipEntry("dist/main.js", Buffer.from("other"));
  const main = zipEntry("main.js", UI);
  const binary = Buffer.concat([Buffer.alloc(1000), other.bytes, Buffer.alloc(77), main.bytes]);
  const entries = findEmbeddedUiEntries(binary);
  assert.equal(entries.length, 1);
  const result = decodeEmbeddedUiEntry(entries[0], main.data);
  assert.ok(result.buffer);
  assert.equal(result.buffer.length, UI.length);
});

test("CRC 不符时拒绝使用", () => {
  const main = zipEntry("main.js", UI, { crc: 1234 });
  const [entry] = findEmbeddedUiEntries(main.bytes);
  assert.match(decodeEmbeddedUiEntry(entry, main.data).reason, /CRC/);
});

test("缺少界面标记时拒绝使用", () => {
  const content = Buffer.from(`'use strict';${"x".repeat(600_000)}`);
  const main = zipEntry("main.js", content);
  const [entry] = findEmbeddedUiEntries(main.bytes);
  assert.match(decodeEmbeddedUiEntry(entry, main.data).reason, /缺少界面标记/);
});

test("2.42.0 起可见文字移入 i18n 词表：只剩小写路由名 automations 时仍通过校验", () => {
  const content = Buffer.from(`'use strict';${"x".repeat(600_000)}"New Conversation""/automations""Plugins""Settings"chrome.i18n.getMessage("automations_title")`);
  const main = zipEntry("main.js", content);
  const [entry] = findEmbeddedUiEntries(main.bytes);
  const result = decodeEmbeddedUiEntry(entry, main.data);
  assert.equal(result.reason, undefined);
  assert.equal(result.buffer.length, content.length);
});

test("尺寸过小的同名文件不当作界面", () => {
  const main = zipEntry("main.js", Buffer.from("tiny"));
  const [entry] = findEmbeddedUiEntries(main.bytes);
  assert.match(decodeEmbeddedUiEntry(entry, main.data).reason, /尺寸异常/);
});

test("自适应目标未记录 uiBundleSize(0) 时仍按 SHA-256 命中缓存；显式指定尺寸不符则拒绝", async () => {
  const sandbox = await mkdtemp(path.join(os.tmpdir(), "agy-zhcn-cache-"));
  const savedStateDir = process.env.AGY_ZHCN_STATE_DIR;
  process.env.AGY_ZHCN_STATE_DIR = sandbox;
  try {
    const uiSha = sha256Buffer(UI);
    const cacheFile = path.join(sandbox, "cache", "2.39.0", uiSha, "main.js");
    await mkdir(path.dirname(cacheFile), { recursive: true });
    await writeFile(cacheFile, UI);

    const hit = await loadCompatibleUiBundle(
      { appVersion: "2.39.0", uiBundleSha256: uiSha, uiBundleSize: 0 },
      { allowLiveFetch: false },
    );
    assert.equal(hit.source, "cache");
    assert.equal(hit.buffer.length, UI.length);

    await assert.rejects(
      () =>
        loadCompatibleUiBundle(
          { appVersion: "2.39.0", uiBundleSha256: uiSha, uiBundleSize: UI.length + 1 },
          { allowLiveFetch: false },
        ),
      /没有找到与当前版本匹配的 UI 缓存/,
    );
  } finally {
    if (savedStateDir === undefined) delete process.env.AGY_ZHCN_STATE_DIR;
    else process.env.AGY_ZHCN_STATE_DIR = savedStateDir;
    await rm(sandbox, { recursive: true, force: true });
  }
});

test("fetchUiBundle 同时支持通过 HTTP 与回环端口读取 2.40.0+ main.js", async () => {
  const payload = Buffer.from("'use strict';console.log('ok');");
  const server = http.createServer((req, res) => {
    if (req.url === "/main.js") {
      res.writeHead(200, { "Content-Type": "application/javascript" });
      res.end(payload);
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = server.address();
    const fetched = await fetchUiBundle(String(port));
    assert.deepEqual(fetched, payload);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
