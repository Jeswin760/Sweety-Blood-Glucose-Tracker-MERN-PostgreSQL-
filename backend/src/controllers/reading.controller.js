const { pool } = require('../config/database');
const HttpError = require('../utils/httpError');

async function create(req, res, next) {
  try {
    const { reading_date, time_slot, glucose_value } = req.body;
    const result = await pool.query(
      `INSERT INTO glucose_readings(user_id,reading_date,time_slot,glucose_value)
       VALUES($1,$2,$3,$4) RETURNING *`,
      [req.user.id, reading_date, time_slot, glucose_value]
    );
    res.status(201).json({ success: true, message: 'Reading created successfully', data: { reading: result.rows[0] } });
  } catch (e) { next(e); }
}
async function list(req, res, next) {
  try {
    const { date, from, to } = req.query;
    if (date && (from || to)) throw new HttpError(400, 'Use date or a date range, not both');
    if ((from && !to) || (!from && to)) throw new HttpError(400, 'Both from and to are required');
    let sql = 'SELECT * FROM glucose_readings WHERE user_id=$1';
    const params = [req.user.id];
    if (date) { params.push(date); sql += ` AND reading_date=$${params.length}`; }
    if (from && to) {
      if (from > to) throw new HttpError(400, 'from must be on or before to');
      params.push(from, to); sql += ` AND reading_date BETWEEN $${params.length-1} AND $${params.length}`;
    }
    sql += ' ORDER BY reading_date DESC, CASE time_slot WHEN \'morning_fasting\' THEN 1 WHEN \'after_breakfast\' THEN 2 WHEN \'after_lunch\' THEN 3 ELSE 4 END';
    const result = await pool.query(sql, params);
    res.json({ success: true, message: 'Readings retrieved', data: { readings: result.rows } });
  } catch (e) { next(e); }
}
async function getOne(req, res, next) {
  try {
    const result = await pool.query('SELECT * FROM glucose_readings WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    if (!result.rowCount) throw new HttpError(404, 'Reading not found');
    res.json({ success: true, message: 'Reading retrieved', data: { reading: result.rows[0] } });
  } catch (e) { next(e); }
}
async function update(req, res, next) {
  try {
    const { reading_date, time_slot, glucose_value } = req.body;
    const result = await pool.query(
      `UPDATE glucose_readings SET reading_date=$1,time_slot=$2,glucose_value=$3,updated_at=CURRENT_TIMESTAMP
       WHERE id=$4 AND user_id=$5 RETURNING *`,
      [reading_date, time_slot, glucose_value, req.params.id, req.user.id]
    );
    if (!result.rowCount) throw new HttpError(404, 'Reading not found');
    res.json({ success: true, message: 'Reading updated successfully', data: { reading: result.rows[0] } });
  } catch (e) { next(e); }
}
async function remove(req, res, next) {
  try {
    const result = await pool.query('DELETE FROM glucose_readings WHERE id=$1 AND user_id=$2 RETURNING id', [req.params.id, req.user.id]);
    if (!result.rowCount) throw new HttpError(404, 'Reading not found');
    res.json({ success: true, message: 'Reading deleted successfully', data: { id: result.rows[0].id } });
  } catch (e) { next(e); }
}
module.exports = { create, list, getOne, update, remove };
