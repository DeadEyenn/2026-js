import Fastify from "fastify";
import cors from "@fastify/cors";
import { randomUUID } from "node:crypto";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: true,
  methods: ["GET", "HEAD", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authentication"],
});

/** @type {Map<string, { id: string, user: string, password: string }>} */
const usersByName = new Map();

/** @type {Map<string, string>} token → user id */
const sessions = new Map();

/** @type {Map<string, Map<string, { id: string, title: string, done: boolean, created_at: string }>>} */
const tasksByUser = new Map();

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

function getUser(request) {
  const token = parseToken(request.headers.authentication);
  if (!token) return null;

  const userId = sessions.get(token);
  if (!userId) return null;

  const record = findUserById(userId);
  if (!record) {
    sessions.delete(token);
    return null;
  }

  return record;
}

function userTasks(userId) {
  let tasks = tasksByUser.get(userId);
  if (!tasks) {
    tasks = new Map();
    tasksByUser.set(userId, tasks);
  }
  return tasks;
}

function unauthorized(reply) {
  return reply.code(401).send({ message: "Not authorized" });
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
  tasksByUser.set(record.id, new Map());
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
  const record = getUser(request);
  if (!record) return unauthorized(reply);
  return { id: record.id, user: record.user };
});

app.get("/task", async (request, reply) => {
  const user = getUser(request);
  if (!user) return unauthorized(reply);
  return [...userTasks(user.id).values()];
});

app.post("/task", async (request, reply) => {
  const user = getUser(request);
  if (!user) return unauthorized(reply);

  const { title } = request.body ?? {};

  if (typeof title !== "string" || title.trim() === "") {
    return reply.code(400).send({ error: "title is required" });
  }

  const task = {
    id: randomUUID(),
    title: title.trim(),
    done: false,
    created_at: new Date().toISOString(),
  };

  userTasks(user.id).set(task.id, task);
  return reply.code(201).send(task);
});

app.put("/task/:id", async (request, reply) => {
  const user = getUser(request);
  if (!user) return unauthorized(reply);

  const { id } = request.params;
  const tasks = userTasks(user.id);
  const task = tasks.get(id);

  if (!task) {
    return reply.code(404).send({ error: "task not found" });
  }

  const { title, done } = request.body ?? {};

  if (typeof title !== "string" || title.trim() === "") {
    return reply.code(400).send({ error: "title is required" });
  }

  if (typeof done !== "boolean") {
    return reply.code(400).send({ error: "done must be boolean" });
  }

  const updated = {
    ...task,
    title: title.trim(),
    done,
  };

  tasks.set(id, updated);
  return updated;
});

app.delete("/task/:id", async (request, reply) => {
  const user = getUser(request);
  if (!user) return unauthorized(reply);

  const { id } = request.params;
  const ok = userTasks(user.id).delete(id);

  if (!ok) {
    return reply.code(404).send({ ok: false });
  }

  return { ok: true };
});

const port = Number(process.env.PORT) || 5000;
const host = process.env.HOST || "0.0.0.0";

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
