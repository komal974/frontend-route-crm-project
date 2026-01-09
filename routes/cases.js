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

module.exports = router;