const express = require('express');
const router = express.Router();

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

// If you are not using CaseModel yet, comment these as well:
///*
const CaseModel = require('../models/caseModel');

router.post('/api/cases', async (req, res) => {
  try {
    const id = await CaseModel.createDraft(req.body);
    res.status(201).json({ id, status: 'draft' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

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

router.get('/api/cases/:id', async (req, res) => {
  try {
    const data = await CaseModel.getCaseById(req.params.id);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/api/cases/:id', async (req, res) => {
  try {
    const id = await CaseModel.updateDraft(req.params.id, req.body);
    res.json({ id, updated: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
//*/

module.exports = router;
