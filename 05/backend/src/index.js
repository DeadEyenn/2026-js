import Fastify from "fastify";
import cors from "@fastify/cors";
import { randomUUID } from "node:crypto";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: true,
  methods: ["GET", "HEAD", "POST"],
});

/** @type {Map<string, { id: string, user: string, password: string }>} */
const usersByName = new Map();

/** @type {Map<string, string>} token → user id */
const sessions = new Map();

function parseToken(header) {
  if (typeof header !== "string") return null;
  const match = header.match(/^Bearer:\s*(.+)$/);
  return match ? match[1].trim() : null;
}

function findUserById(id) {
  for (const user of usersByName.values()) {
    if (user.id === id) return user;
  }
  return null;
}

app.post("/user/register", async (request, reply) => {
  const { user, password } = request.body ?? {};

  if (typeof user !== "string" || user.trim() === "") {
    return reply.code(400).send({ message: "user is required" });
  }

  if (typeof password !== "string" || password === "") {
    return reply.code(400).send({ message: "password is required" });
  }

  const name = user.trim();

  if (usersByName.has(name)) {
    return reply.code(409).send({ message: "User already exists" });
  }

  const record = {
    id: randomUUID(),
    user: name,
    password,
  };

  usersByName.set(name, record);
  return reply.code(201).send({ id: record.id, user: record.user });
});

app.post("/user/login", async (request, reply) => {
  const { user, password } = request.body ?? {};

  if (typeof user !== "string" || typeof password !== "string") {
    return reply.code(401).send({ message: "Not authorized" });
  }

  const record = usersByName.get(user.trim());

  if (!record || record.password !== password) {
    return reply.code(401).send({ message: "Not authorized" });
  }

  const token = randomUUID();
  sessions.set(token, record.id);

  return reply.code(201).send({
    id: record.id,
    user: record.user,
    token,
  });
});

app.post("/user/logout", async (request, reply) => {
  const token = parseToken(request.headers.authentication);

  if (!token || !sessions.has(token)) {
    return reply.code(401).send({ message: "Already logged out" });
  }

  sessions.delete(token);
  return { ok: true };
});

app.get("/user/current", async (request, reply) => {
  const token = parseToken(request.headers.authentication);

  if (!token) {
    return reply.code(401).send({ message: "Not authorized" });
  }

  const userId = sessions.get(token);
  if (!userId) {
    return reply.code(401).send({ message: "Not authorized" });
  }

  const record = findUserById(userId);
  if (!record) {
    sessions.delete(token);
    return reply.code(401).send({ message: "Not authorized" });
  }

  return { id: record.id, user: record.user };
});

const port = Number(process.env.PORT) || 5000;
const host = process.env.HOST || "0.0.0.0";

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
