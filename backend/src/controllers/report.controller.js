const { pool } = require('../config/database');
const HttpError = require('../utils/httpError');
const { isValidDateString, todayUtc } = require('../utils/dates');

async function aggregate(userId, from, to) {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS total_count, MAX(glucose_value)::int AS highest,
            MIN(glucose_value)::int AS lowest,
            CASE WHEN COUNT(*)=0 THEN NULL ELSE ROUND(AVG(glucose_value),1)::numeric(10,1) END AS average
     FROM glucose_readings WHERE user_id=$1 AND reading_date >= $2 AND reading_date <= $3`,
    [userId, from, to]
  );
  const row = result.rows[0];
  return { total_count: row.total_count, highest: row.highest, lowest: row.lowest,
    average: row.average === null ? null : Number(row.average), from, to };
}
async function daily(req, res, next) {
  try {
    const date = req.query.date || todayUtc();
    if (!isValidDateString(date) || date > todayUtc()) throw new HttpError(400, 'date must be a valid date no later than today');
    const stats = await aggregate(req.user.id, date, date);
    const readings = await pool.query(
      `SELECT id,reading_date,time_slot,glucose_value,created_at,updated_at
       FROM glucose_readings WHERE user_id=$1 AND reading_date=$2
       ORDER BY CASE time_slot WHEN 'morning_fasting' THEN 1 WHEN 'after_breakfast' THEN 2 WHEN 'after_lunch' THEN 3 ELSE 4 END`,
      [req.user.id, date]
    );
    res.json({ success: true, message: 'Daily report', data: { ...stats, readings: readings.rows } });
  } catch (e) { next(e); }
}
async function monthToDate(req, res, next) {
  try {
    const today = todayUtc();
    const from = `${today.slice(0,7)}-01`;
    const stats = await aggregate(req.user.id, from, today);
    res.json({ success: true, message: 'Month-to-date report', data: stats });
  } catch (e) { next(e); }
}
async function previousMonth(req, res, next) {
  try {
    const now = new Date();
    const firstCurrent = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const lastPrevious = new Date(firstCurrent.getTime() - 86400000);
    const from = `${lastPrevious.getUTCFullYear()}-${String(lastPrevious.getUTCMonth()+1).padStart(2,'0')}-01`;
    const to = lastPrevious.toISOString().slice(0,10);
    const stats = await aggregate(req.user.id, from, to);
    res.json({ success: true, message: 'Previous-month report', data: stats });
  } catch (e) { next(e); }
}
module.exports = { daily, monthToDate, previousMonth };
