const express = require('express');
const router = express.Router();
const db = require('../db'); // PostgreSQL helper

// FAKE DATABASE for templates + tasks (kept in memory)
let fakeTemplates = [
  {
    _id: 't1',
    template_name: 'Divorce Template',
    practice_area: 'Family Law',
    checklist: [
      { task_name: 'File Petition', offset_days: 0, role: 'Attorney' },
      { task_name: 'Serve Notice', offset_days: 3, role: 'Clerk' }
    ]
  }
];

let fakeTasks = [];

/**
 * 1️⃣ ALL MATTERS TABLE  →  GET /matters
 * Uses PostgreSQL "matters" table
 */
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, title, client, practice_area, status, jurisdiction, description, assigned_to, created_at FROM matters ORDER BY created_at DESC'
    );

    const matters = result.rows.map((row) => ({
      _id: row.id,
      title: row.title,
      client: row.client,
      practice_area: row.practice_area,
      status: row.status,
      jurisdiction: row.jurisdiction,
      description: row.description,
      assigned_to: row.assigned_to ? [row.assigned_to] : [],
      created_at: row.created_at
    }));

    res.render('matters', { matters });
  } catch (err) {
    console.error('Error fetching matters from PostgreSQL:', err);
    res.render('matters', { matters: [] });
  }
});

/**
 * 2️⃣ CREATE MATTER FORM  →  GET /matters/new
 */
router.get('/new', (req, res) => {
  res.render('matters-new');
});

/**
 * 3️⃣ TEMPLATES PAGE  →  GET /matters/templates
 * (still using fakeTemplates)
 */
router.get('/templates', (req, res) => {
  res.render('templates', { templates: fakeTemplates });
});

/**
 * 4️⃣ MATTER WORKSPACE  →  GET /matters/:id
 * Loads single matter from PostgreSQL
 */
router.get('/:id', async (req, res) => {
  try {
    const matterRes = await db.query(
      'SELECT id, title, client, practice_area, status, jurisdiction, description, assigned_to, created_at FROM matters WHERE id = $1',
      [req.params.id]
    );

    if (matterRes.rowCount === 0) {
      return res.status(404).render('matter-workspace', { matter: null, tasks: [] });
    }

    const row = matterRes.rows[0];
    const matter = {
      _id: row.id,
      title: row.title,
      client: row.client,
      practice_area: row.practice_area,
      status: row.status,
      jurisdiction: row.jurisdiction,
      description: row.description,
      assigned_to: row.assigned_to ? [row.assigned_to] : [],
      created_at: row.created_at
    };

    const matterTasks = fakeTasks.filter(
      (t) => String(t.matter_id) === String(row.id)
    );

    res.render('matter-workspace', { matter, tasks: matterTasks });
  } catch (err) {
    console.error('Error fetching matter from PostgreSQL:', err);
    res.status(500).render('matter-workspace', { matter: null, tasks: [] });
  }
});

/**
 * 5️⃣ CREATE MATTER API  →  POST /matters/api/matters
 * Inserts into PostgreSQL "matters" table
 */
router.post('/api/matters', async (req, res) => {
  try {
    const {
      title,
      client,
      practice_area,
      status = 'Open',
      jurisdiction = '',
      description = '',
      assigned_to = ''
    } = req.body;

    const result = await db.query(
      `INSERT INTO matters
       (title, client, practice_area, status, jurisdiction, description, assigned_to)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id`,
      [title, client, practice_area, status, jurisdiction, description, assigned_to]
    );

    res.json({ success: true, id: result.rows[0].id });
  } catch (err) {
    console.error('Error inserting matter into PostgreSQL:', err);
    res.status(500).json({ success: false });
  }
});

/**
 * 6️⃣ CREATE TEMPLATE API  →  POST /matters/api/templates
 * Keeps templates in memory
 */
router.post('/api/templates', (req, res) => {
  const newTemplate = {
    _id: 't' + Date.now(),
    template_name: req.body.template_name,
    practice_area: req.body.practice_area,
    checklist: req.body.checklist || []
  };
  fakeTemplates.unshift(newTemplate);
  res.json({ success: true, id: newTemplate._id });
});

/**
 * 7️⃣ APPLY TEMPLATE (Creates Tasks)  →  POST /matters/api/matters/:id/apply-template/:templateId
 * Tasks still in memory
 */
router.post('/api/matters/:id/apply-template/:templateId', (req, res) => {
  const template = fakeTemplates.find((t) => t._id === req.params.templateId);
  if (!template) return res.json({ success: false });

  const newTasks = template.checklist.map((task, index) => ({
    _id: 'task' + Date.now() + index,
    matter_id: req.params.id,
    task_name: task.task_name,
    due_date: new Date(Date.now() + (task.offset_days || 0) * 24 * 60 * 60 * 1000),
    status: 'Pending',
    role: task.role || 'Attorney'
  }));

  fakeTasks.push(...newTasks);
  res.json({ success: true, tasks_created: newTasks.length });
});
//active chnange
router.get('/', async (req, res) => {
  // ...
  res.render('matters', { matters, activePath: req.path });
});

router.get('/new', (req, res) => {
  res.render('matters-new', { activePath: req.path });
});

router.get('/templates', (req, res) => {
  res.render('templates', { templates, activePath: req.path });
});

router.get('/:id', async (req, res) => {
  // ...
  res.render('matter-workspace', { matter, tasks, activePath: req.path });
});
//back to home <a href="/" class="btn btn-primary mb-3">
  // List templates
router.get('/templates', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM matter_templates ORDER BY id DESC');
    res.render('templates', {
      title: 'Matter Templates',
      templates: result.rows,
      activePath: req.path
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading templates');
  }
});

// New template form (simple textarea list of tasks)
router.get('/templates/new', (req, res) => {
  res.render('templates-new', {
    title: 'New Template',
    activePath: req.path
  });
});

// Save new template

router.get('/templates', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM matter_templates ORDER BY id DESC');
    res.render('templates', {
      title: 'Matter Templates',
      templates: result.rows,
      activePath: req.path   // ← add this
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading templates');
  }
});


module.exports = router;
