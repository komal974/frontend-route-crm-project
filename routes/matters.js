const express = require('express');
const router = express.Router();

// FAKE DATABASE (No MongoDB needed)
let fakeMatters = [
  { _id: 'm1', title: 'Divorce Case', client: 'John Smith', practice_area: 'Family Law', status: 'Open', jurisdiction: 'Delhi HC', description: 'Divorce proceedings', assigned_to: ['John Doe'], created_at: new Date() }
];
let fakeTemplates = [
  { _id: 't1', template_name: 'Divorce Template', practice_area: 'Family Law', checklist: [
    { task_name: 'File Petition', offset_days: 0, role: 'Attorney' },
    { task_name: 'Serve Notice', offset_days: 3, role: 'Clerk' }
  ]}
];
let fakeTasks = [];

// 1️⃣ ALL MATTERS TABLE
router.get('/matters', (req, res) => {
  res.render('matters', { matters: fakeMatters });
});

// 2️⃣ CREATE MATTER FORM
router.get('/matters/new', (req, res) => {
  res.render('matters-new');
});

// 3️⃣ MATTER WORKSPACE
router.get('/matters/:id', (req, res) => {
  const matter = fakeMatters.find(m => m._id === req.params.id) || fakeMatters[0];
  const matterTasks = fakeTasks.filter(t => t.matter_id === req.params.id);
  res.render('matter-workspace', { matter, tasks: matterTasks });
});

// 4️⃣ TEMPLATES PAGE
router.get('/matters/templates', (req, res) => {
  res.render('templates', { templates: fakeTemplates });
});

// 5️⃣ CREATE MATTER API
router.post('/api/matters', (req, res) => {
  const newMatter = {
    _id: 'm' + Date.now(),
    title: req.body.title,
    client: req.body.client,
    practice_area: req.body.practice_area,
    status: req.body.status || 'Open',
    jurisdiction: req.body.jurisdiction || '',
    description: req.body.description || '',
    assigned_to: req.body.assigned_to ? [req.body.assigned_to] : [],
    created_at: new Date()
  };
  fakeMatters.unshift(newMatter);
  res.json({ success: true, id: newMatter._id });
});

// 6️⃣ CREATE TEMPLATE API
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

// 7️⃣ APPLY TEMPLATE (Creates Tasks)
router.post('/api/matters/:id/apply-template/:templateId', (req, res) => {
  const template = fakeTemplates.find(t => t._id === req.params.templateId);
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

module.exports = router;
