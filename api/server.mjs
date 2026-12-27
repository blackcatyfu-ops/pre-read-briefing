import http from "node:http";
import crypto from "node:crypto";
import { Firestore } from "@google-cloud/firestore";

const PORT = Number(process.env.PORT) || 8080;
const DATABASE_ID = process.env.FIRESTORE_DATABASE_ID || "pre-read-requests-db";
const COLLECTION = "book_requests";

const db = new Firestore({ databaseId: DATABASE_ID });

const ALLOWED_TYPES = new Set([
  "Tiểu thuyết (Fiction)",
  "Phi hư cấu (Non-fiction)"
]);

const MAX_BODY_BYTES = 4096;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_WRITES = 12;
const ipHits = new Map();

function cleanText(raw, maxLen) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\x00-\x1F\x7F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function slugifyTitle(title) {
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  if (slug) return slug;
  const hash = crypto.createHash("sha256").update(title).digest("hex").slice(0, 12);
  return `book-${hash}`;
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (origin === "https://blackcatyfu-ops.github.io") return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return false;
}

function applyCors(req, res) {
  const origin = req.headers.origin;
  res.setHeader("Vary", "Origin");
  if (isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Max-Age", "86400");
}

function sendJson(req, res, statusCode, payload) {
  applyCors(req, res);
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function checkRateLimit(ip) {
  const now = Date.now();
  if (ipHits.size > 500) {
    for (const [key, list] of ipHits.entries()) {
      const kept = list.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (kept.length === 0) ipHits.delete(key);
      else ipHits.set(key, kept);
    }
  }
  const existing = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (existing.length >= RATE_MAX_WRITES) {
    ipHits.set(ip, existing);
    return false;
  }
  existing.push(now);
  ipHits.set(ip, existing);
  return true;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        const err = new Error("Payload too large");
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          const err = new Error("Invalid JSON object");
          err.statusCode = 400;
          reject(err);
          return;
        }
        resolve(parsed);
      } catch (_) {
        const err = new Error("Invalid JSON");
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function toPublicItem(id, data) {
  return {
    id,
    title: String(data.title || ""),
    author: String(data.author || ""),
    bookType: String(data.bookType || "Tiểu thuyết (Fiction)"),
    boundary: String(data.boundary || "Mở màn (~5% Kindle)"),
    votes: Number(data.votes) || 1,
    createdAt: String(data.createdAt || "")
  };
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = reqUrl.pathname;
    const method = req.method || "GET";

    if (method === "OPTIONS") {
      applyCors(req, res);
      res.writeHead(204);
      res.end();
      return;
    }

    if (method === "GET" && pathname === "/health") {
      sendJson(req, res, 200, { ok: true });
      return;
    }

    if (method === "GET" && pathname === "/api/requests") {
      const snap = await db
        .collection(COLLECTION)
        .orderBy("votes", "desc")
        .limit(40)
        .get();

      const rows = [];
      snap.forEach((doc) => {
        const data = doc.data() || {};
        if (data.status === "added") return;
        rows.push({
          id: doc.id,
          data,
          updatedAt: String(data.updatedAt || data.createdAt || "")
        });
      });

      rows.sort((a, b) => {
        const voteDiff = (Number(b.data.votes) || 0) - (Number(a.data.votes) || 0);
        if (voteDiff !== 0) return voteDiff;
        return b.updatedAt.localeCompare(a.updatedAt);
      });

      const items = rows.slice(0, 20).map((r) => toPublicItem(r.id, r.data));
      sendJson(req, res, 200, { items });
      return;
    }

    if (method === "POST" && pathname === "/api/requests") {
      const ip = getClientIp(req);
      if (!checkRateLimit(ip)) {
        sendJson(req, res, 429, { error: "Bạn gửi hơi nhanh - vui lòng thử lại sau ít phút." });
        return;
      }

      const body = await readJsonBody(req);
      const honeypot = cleanText(body.website, 100);
      if (honeypot) {
        sendJson(req, res, 200, { ok: true, action: "created", item: null });
        return;
      }

      const title = cleanText(body.title, 140);
      if (!title) {
        sendJson(req, res, 400, { error: "Vui lòng nhập tên sách." });
        return;
      }

      const author = cleanText(body.author, 100);
      const rawType = cleanText(body.bookType, 40);
      const bookType = ALLOWED_TYPES.has(rawType) ? rawType : "Tiểu thuyết (Fiction)";
      const boundary = cleanText(body.boundary, 120) || "Mở màn (~5% Kindle)";
      const notes = cleanText(body.notes, 300);
      const docId = slugifyTitle(title);
      const docRef = db.collection(COLLECTION).doc(docId);
      const now = new Date().toISOString();

      const result = await db.runTransaction(async (tx) => {
        const doc = await tx.get(docRef);
        if (doc.exists) {
          const existing = doc.data() || {};
          const nextVotes = (Number(existing.votes) || 0) + 1;
          const updates = {
            votes: nextVotes,
            updatedAt: now
          };
          if (!existing.author && author) {
            updates.author = author;
          }
          tx.update(docRef, updates);
          return {
            action: "voted",
            statusCode: 200,
            item: toPublicItem(docId, { ...existing, ...updates })
          };
        }

        const record = {
          title,
          author,
          bookType,
          boundary,
          notes,
          votes: 1,
          status: "pending",
          createdAt: now,
          updatedAt: now
        };
        tx.set(docRef, record);
        return {
          action: "created",
          statusCode: 201,
          item: toPublicItem(docId, record)
        };
      });

      sendJson(req, res, result.statusCode, {
        ok: true,
        action: result.action,
        item: result.item
      });
      return;
    }

    const voteMatch = method === "POST" ? pathname.match(/^\/api\/requests\/([a-z0-9-]{1,80})\/vote$/) : null;
    if (voteMatch) {
      const ip = getClientIp(req);
      if (!checkRateLimit(ip)) {
        sendJson(req, res, 429, { error: "Bạn gửi hơi nhanh - vui lòng thử lại sau ít phút." });
        return;
      }

      const docId = voteMatch[1];
      const docRef = db.collection(COLLECTION).doc(docId);
      const now = new Date().toISOString();

      const item = await db.runTransaction(async (tx) => {
        const doc = await tx.get(docRef);
        if (!doc.exists) return null;
        const existing = doc.data() || {};
        const nextVotes = (Number(existing.votes) || 0) + 1;
        const updates = { votes: nextVotes, updatedAt: now };
        tx.update(docRef, updates);
        return toPublicItem(docId, { ...existing, ...updates });
      });

      if (!item) {
        sendJson(req, res, 404, { error: "Không tìm thấy đề xuất sách này." });
        return;
      }

      sendJson(req, res, 200, { ok: true, item });
      return;
    }

    sendJson(req, res, 404, { error: "Not found" });
  } catch (err) {
    const code = err && typeof err.statusCode === "number" ? err.statusCode : 500;
    if (code >= 500) {
      console.error("Request error:", err);
    }
    sendJson(req, res, code, {
      error: code === 413 ? "Dữ liệu gửi lên quá lớn." : code === 400 ? "Dữ liệu không hợp lệ." : "Lỗi máy chủ nội bộ."
    });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`pre-read-requests-api listening on port ${PORT} (db=${DATABASE_ID})`);
});
