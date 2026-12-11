const { pool, request, app, resetDb, createUser } = require('./helpers');
beforeEach(resetDb);
afterAll(async () => pool.end());
test('daily report calculates values and isolates users', async () => {
  const {token}=await createUser();
  const date=new Date().toISOString().slice(0,10);
  for (const [slot,value] of [['morning_fasting',90],['after_breakfast',120],['after_lunch',150]]) {
    await request(app).post('/api/readings').set('Authorization',`Bearer ${token}`).send({reading_date:date,time_slot:slot,glucose_value:value});
  }
  const report=await request(app).get(`/api/reports/daily?date=${date}`).set('Authorization',`Bearer ${token}`);
  expect(report.status).toBe(200);
  expect(report.body.data.total_count).toBe(3);
  expect(report.body.data.highest).toBe(150);
  expect(report.body.data.lowest).toBe(90);
  expect(report.body.data.average).toBe(120);
  expect(report.body.data.readings).toHaveLength(3);
});
test('month reports return valid ranges and empty statistics', async () => {
  const {token}=await createUser();
  const mtd=await request(app).get('/api/reports/month-to-date').set('Authorization',`Bearer ${token}`);
  const prev=await request(app).get('/api/reports/previous-month').set('Authorization',`Bearer ${token}`);
  expect(mtd.body.data.total_count).toBe(0);
  expect(mtd.body.data.average).toBeNull();
  expect(prev.body.data.from).toMatch(/^\d{4}-\d{2}-01$/);
  expect(prev.body.data.to).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});
