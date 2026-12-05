const db = require("./database");

const internships = [
  {
    title: "Frontend Developer Intern",
    company: "Tech Solutions",
    location: "Chennai",
    type: "Remote",
    description: "Build responsive user interfaces using HTML, CSS and JavaScript.",
    applyUrl: "https://example.com/apply/frontend"
  },
  {
    title: "Python Developer Intern",
    company: "Code Works",
    location: "Bengaluru",
    type: "Hybrid",
    description: "Assist with Python programming, APIs and backend development.",
    applyUrl: "https://example.com/apply/python"
  },
  {
    title: "Web Development Intern",
    company: "Digital Hub",
    location: "Coimbatore",
    type: "On-site",
    description: "Create and maintain websites using modern web technologies.",
    applyUrl: "https://example.com/apply/web"
  }
];

const insert = db.prepare(`
  INSERT INTO internships (title, company, location, type, description, applyUrl)
  VALUES (@title, @company, @location, @type, @description, @applyUrl)
`);

const existing = db.prepare("SELECT COUNT(*) AS total FROM internships").get();
if (existing.total === 0) {
  const insertMany = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });
  insertMany(internships);
  console.log(`Seeded ${internships.length} sample internship records.`);
} else {
  console.log("Seed data skipped: the internships table already contains records.");
}

db.close();
