const db = require('../config/db');

// create draft case + related rows
async function createDraft(payload) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const insertCase = `
      INSERT INTO cases (title, court, district, bench,
        case_type, filing_category, filing_language, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id
    `;
    const { rows } = await client.query(insertCase, [
      payload.title,
      payload.court,
      payload.district,
      payload.bench,
      payload.case_type,
      payload.filing_category,
      payload.filing_language,
      'draft'
    ]);
    const caseId = rows[0].id;

    // parties
    const partySql = `
      INSERT INTO case_parties
        (case_id, role, party_type, name, mobile, email,
         address1, address2, city, state, pincode, country)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
    `;
    for (const p of payload.parties || []) {
      await client.query(partySql, [
        caseId, p.role, p.party_type, p.name,
        p.mobile, p.email, p.address1, p.address2,
        p.city, p.state, p.pincode, p.country
      ]);
    }

    // facts
    const factSql = `
      INSERT INTO case_facts
        (case_id, fact_date, fact_title, fact_desc)
      VALUES ($1,$2,$3,$4)
    `;
    for (const f of payload.facts || []) {
      await client.query(factSql, [
        caseId, f.fact_date, f.fact_title, f.fact_desc
      ]);
    }

    // case_details
    const detailsSql = `
      INSERT INTO case_details
        (case_id, cause_of_action_date, cause_of_action,
         subject, prayer, valuation, dispute_arising_out_of, acts_json)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    `;
    await client.query(detailsSql, [
      caseId,
      payload.cause_of_action_date,
      payload.cause_of_action_text,
      payload.subject,
      payload.prayer,
      payload.valuation,
      payload.dispute_arising_out_of,
      JSON.stringify(payload.acts || [])
    ]);

    await client.query('COMMIT');
    return caseId;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function listDrafts() {
  const { rows } = await db.query(
    'SELECT * FROM cases WHERE status = $1 ORDER BY created_at DESC',
    ['draft']
  );
  return rows;
}

async function getCaseById(id) {
  const [caseRes, partiesRes, factsRes, detailsRes] = await Promise.all([
    db.query('SELECT * FROM cases WHERE id = $1', [id]),
    db.query('SELECT * FROM case_parties WHERE case_id = $1', [id]),
    db.query('SELECT * FROM case_facts   WHERE case_id = $1', [id]),
    db.query('SELECT * FROM case_details WHERE case_id = $1', [id])
  ]);
  return {
    case: caseRes.rows[0],
    parties: partiesRes.rows,
    facts: factsRes.rows,
    details: detailsRes.rows[0]
  };
}

async function updateDraft(id, payload) {
  await db.query(
    'UPDATE cases SET title=$1, court=$2, district=$3, bench=$4, case_type=$5, filing_category=$6, filing_language=$7 WHERE id=$8',
    [
      payload.title,
      payload.court,
      payload.district,
      payload.bench,
      payload.case_type,
      payload.filing_category,
      payload.filing_language,
      id
    ]
  );
  return id;
}

module.exports = {
  createDraft,
  listDrafts,
  getCaseById,
  updateDraft
};