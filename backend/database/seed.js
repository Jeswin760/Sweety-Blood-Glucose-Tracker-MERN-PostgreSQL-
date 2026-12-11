require("dotenv").config();
const bcrypt = require("bcrypt");
const { pool } = require("../src/config/database");

(async () => {
  try {
    const email = "demo@sweety.local";
    const passwordHash = await bcrypt.hash(
      "Demo@12345",
      Number(process.env.BCRYPT_ROUNDS || 12),
    );
    const userResult = await pool.query(
      `INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3)
       ON CONFLICT ((lower(email))) DO UPDATE SET name=EXCLUDED.name
       RETURNING id`,
      ["Sweety Demo", email, passwordHash],
    );
    const userId = userResult.rows[0].id;
    const today = new Date();
    const date = (d) => d.toISOString().slice(0, 10);
    const samples = [
      [date(today), "morning_fasting", 96],
      [date(today), "after_breakfast", 132],
      [date(today), "after_lunch", 145],
      [date(today), "after_dinner", 118],
      [
        date(
          new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 5)),
        ),
        "morning_fasting",
        101,
      ],
      [
        date(
          new Date(
            Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 3),
          ),
        ),
        "morning_fasting",
        110,
      ],
      [
        date(
          new Date(
            Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 3),
          ),
        ),
        "after_lunch",
        154,
      ],
    ];
    for (const [day, slot, value] of samples) {
      await pool.query(
        `INSERT INTO glucose_readings(user_id,reading_date,time_slot,glucose_value)
         VALUES($1,$2,$3,$4) ON CONFLICT(user_id,reading_date,time_slot)
         DO UPDATE SET glucose_value=EXCLUDED.glucose_value, updated_at=CURRENT_TIMESTAMP`,
        [userId, day, slot, value],
      );
    }
    console.log(
      "Demo seed complete. Email: demo@sweety.local / Password: Demo@12345",
    );
  } catch (err) {
    console.error("Seed failed - Full error:");
    console.error(err);
    console.error(err?.stack);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
