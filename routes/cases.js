const express = require('express');
const router = express.Router();

const Matter = require('../models/Matter');
const MatterTemplate = require('../models/Template');
const Task = require('../models/Task');

// Case Filing Wizard
router.get('/new', (req, res) => {
  res.render('form-wizard', { title: 'New Case Filing' });
});

router.post('/submit', (req, res) => {
  const caseData = req.body;
  console.log('Case submitted:', caseData);
  res.json({ success: true, caseId: 'CASE-' + Date.now() });
});

// Drafts route (bonus)
router.get('/drafts', (req, res) => {
  res.render('case-drafts', { title: 'Case Drafts' });
});

// Backend code

const CaseModel = require('../models/caseModel');

// POST /api/cases  -> create draft
router.post('/api/cases', async (req, res) => {
  try {
    const id = await CaseModel.createDraft(req.body);
    res.status(201).json({ id, status: 'draft' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/cases?status=draft
router.get('/api/cases', async (req, res) => {
  try {
    if (req.query.status === 'draft') {
      const drafts = await CaseModel.listDrafts();
      return res.json(drafts);
    }
    res.status(400).json({ error: 'Unsupported status' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/cases/:id
router.get('/api/cases/:id', async (req, res) => {
  try {
    const data = await CaseModel.getCaseById(req.params.id);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/cases/:id  -> edit draft
router.put('/api/cases/:id', async (req, res) => {
  try {
    const id = await CaseModel.updateDraft(req.params.id, req.body);
    res.json({ id, updated: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});



//matter code



// GET /api/matters - List all matters
router.get('/matters', async (req, res) => {
  try {
    const { status, practice_area, assigned_to } = req.query;
    let filter = {};
    
    if (status) filter.status = status;
    if (practice_area) filter.practice_area = practice_area;
    if (assigned_to) filter.assigned_to = assigned_to;

    const matters = await Matter.find(filter).populate('assigned_to');
    res.json(matters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/matters - Create new matter
router.post('/matters', async (req, res) => {
  try {
    const matter = new Matter(req.body);
    await matter.save();
    res.status(201).json(matter);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/templates - List templates
router.get('/templates', async (req, res) => {
  try {
    const templates = await MatterTemplate.find().sort({ created_at: -1 });
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/matters/apply-template - Apply template to matter ✅ MAIN API
router.post('/matters/apply-template', async (req, res) => {
  try {
    const { matter_id, template_id } = req.body;

    // Verify matter exists
    const matter = await Matter.findById(matter_id);
    if (!matter) return res.status(404).json({ error: 'Matter not found' });

    // Get template
    const template = await MatterTemplate.findById(template_id);
    if (!template) return res.status(404).json({ error: 'Template not found' });

    // Create tasks from template checklist
    const tasks = template.checklist.map(task => ({
      matter_id,
      template_id,
      task_name: task.task_name,
      offset_days: task.offset_days,
      role: task.role,
      owner: task.owner,
      mandatory: task.mandatory,
      due_date: new Date(Date.now() + (task.offset_days * 24 * 60 * 60 * 1000))
    }));

    // Save all tasks
    await Task.insertMany(tasks);
    
    res.json({ 
      message: `${tasks.length} tasks created successfully`,
      tasks_count: tasks.length,
      matter_title: matter.title 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/matters/:id/workspace - Get matter workspace data
router.get('/matters/:id/workspace', async (req, res) => {
  try {
    const matter = await Matter.findById(req.params.id).populate('assigned_to');
    const tasks = await Task.find({ matter_id: req.params.id });
    
    res.json({
      matter,
      parties: [], // matter_parties collection
      tasks,
      documents: [], // documents collection
      billing_summary: {} // billing collection
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

