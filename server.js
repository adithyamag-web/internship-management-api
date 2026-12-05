const express = require("express");
const db = require("./database");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

const fields = ["title", "company", "location", "type", "description", "applyUrl"];

function validateInternship(body, partial = false) {
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return ["Request body must be a JSON object."];
  }

  for (const field of fields) {
    if (!partial || Object.prototype.hasOwnProperty.call(body, field)) {
      if (typeof body[field] !== "string" || body[field].trim() === "") {
        errors.push(`${field} is required and must be a non-empty string.`);
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "applyUrl") &&
      typeof body.applyUrl === "string" && body.applyUrl.trim() !== "") {
    try {
      const parsed = new URL(body.applyUrl);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        errors.push("applyUrl must use HTTP or HTTPS.");
      }
    } catch {
      errors.push("applyUrl must be a valid URL.");
    }
  }
  return errors;
}

function cleanPayload(body) {
  return Object.fromEntries(fields.map((field) => [field, body[field].trim()]));
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

app.get("/", (req, res) => {
  res.json({
    message: "Internship Management API is running.",
    endpoints: {
      list: "GET /api/internships",
      getOne: "GET /api/internships/:id",
      create: "POST /api/internships",
      update: "PUT /api/internships/:id",
      delete: "DELETE /api/internships/:id"
    }
  });
});

// List records with validated pagination.
app.get("/api/internships", (req, res) => {
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

  if (!Number.isInteger(page) || page < 1) {
    return res.status(400).json({ error: "page must be a positive integer." });
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: "limit must be an integer between 1 and 100." });
  }

  const total = db.prepare("SELECT COUNT(*) AS total FROM internships").get().total;
  const items = db.prepare(`
    SELECT * FROM internships
    ORDER BY id DESC
    LIMIT ? OFFSET ?
  `).all(limit, (page - 1) * limit);

  res.json({
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});

// Get one internship.
app.get("/api/internships/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "id must be a positive integer." });

  const item = db.prepare("SELECT * FROM internships WHERE id = ?").get(id);
  if (!item) return res.status(404).json({ error: "Internship not found." });
  res.json({ data: item });
});

// Create an internship.
app.post("/api/internships", (req, res) => {
  const errors = validateInternship(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const payload = cleanPayload(req.body);
  const result = db.prepare(`
    INSERT INTO internships (title, company, location, type, description, applyUrl)
    VALUES (@title, @company, @location, @type, @description, @applyUrl)
  `).run(payload);

  const created = db.prepare("SELECT * FROM internships WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ message: "Internship created successfully.", data: created });
});

// Replace all editable fields of an internship.
app.put("/api/internships/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "id must be a positive integer." });

  const existing = db.prepare("SELECT id FROM internships WHERE id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Internship not found." });

  const errors = validateInternship(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const payload = cleanPayload(req.body);
  db.prepare(`
    UPDATE internships
    SET title=@title, company=@company, location=@location, type=@type,
        description=@description, applyUrl=@applyUrl, updatedAt=CURRENT_TIMESTAMP
    WHERE id=@id
  `).run({ ...payload, id });

  const updated = db.prepare("SELECT * FROM internships WHERE id = ?").get(id);
  res.json({ message: "Internship updated successfully.", data: updated });
});

// Delete an internship.
app.delete("/api/internships/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "id must be a positive integer." });

  const result = db.prepare("DELETE FROM internships WHERE id = ?").run(id);
  if (result.changes === 0) return res.status(404).json({ error: "Internship not found." });
  res.json({ message: "Internship deleted successfully.", id });
});

// Handle malformed JSON separately from unexpected server errors.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON request body." });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

const server = app.listen(PORT, () => {
  console.log(`Internship API listening at http://localhost:${PORT}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
