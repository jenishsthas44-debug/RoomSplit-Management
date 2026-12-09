import test from "node:test";
import assert from "node:assert/strict";
import { protect } from "../middleware/authMiddleware.js";
import { corsMiddleware } from "../middleware/corsMiddleware.js";
import { errorHandler } from "../middleware/errorHandler.js";
import { notFound } from "../middleware/notFound.js";
import { AppError } from "../utils/AppError.js";

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    ended: false,
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    sendStatus(code) {
      this.statusCode = code;
      this.ended = true;
      return this;
    },
  };
}

test("protect rejects requests without cookie or Bearer token", async () => {
  const req = { cookies: {}, headers: {} };
  const res = createMockRes();
  await assert.rejects(
    () => protect(req, res, () => {}),
    (err) => err instanceof AppError && err.status === 401 && err.message === "Not logged in",
  );
});

test("protect rejects invalid JWT tokens", async () => {
  process.env.JWT_SECRET = "test-secret";
  const req = { cookies: { token: "invalid.jwt.token" }, headers: {} };
  const res = createMockRes();
  await assert.rejects(
    () => protect(req, res, () => {}),
    (err) => err instanceof AppError && err.status === 401 && err.message === "Invalid or expired token",
  );
});

test("corsMiddleware sets credentials headers and answers OPTIONS preflight", () => {
  const req = {
    method: "OPTIONS",
    headers: { origin: "http://localhost:5173" },
  };
  const res = createMockRes();
  let nextCalled = false;
  corsMiddleware(req, res, () => {
    nextCalled = true;
  });
  assert.equal(res.statusCode, 204);
  assert.equal(res.headers["Access-Control-Allow-Origin"], "http://localhost:5173");
  assert.equal(res.headers["Access-Control-Allow-Credentials"], "true");
  assert.equal(nextCalled, false);
});

test("notFound returns 404 JSON response", () => {
  const res = createMockRes();
  notFound({}, res);
  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { message: "Route not found" });
});

test("errorHandler formats AppError and invalid JSON errors", () => {
  const res1 = createMockRes();
  errorHandler(new AppError("Room not found", 404), {}, res1, () => {});
  assert.equal(res1.statusCode, 404);
  assert.deepEqual(res1.body, { message: "Room not found" });

  const res2 = createMockRes();
  errorHandler({ type: "entity.parse.failed" }, {}, res2, () => {});
  assert.equal(res2.statusCode, 400);
  assert.deepEqual(res2.body, { message: "Invalid JSON in the request body" });
});
