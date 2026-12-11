const { pool, request, app, resetDb, createUser } = require('./helpers');
beforeEach(resetDb);
afterAll(async () => pool.end());
const today = () => new Date().toISOString().slice(0,10);
const payload = (overrides={}) => ({reading_date:today(),time_slot:'morning_fasting',glucose_value:100,...overrides});
test('creates, lists, updates and deletes own reading', async () => {
  const {token}=await createUser();
  const created=await request(app).post('/api/readings').set('Authorization',`Bearer ${token}`).send(payload());
  expect(created.status).toBe(201);
  const id=created.body.data.reading.id;
  expect((await request(app).get('/api/readings').set('Authorization',`Bearer ${token}`)).body.data.readings).toHaveLength(1);
  const updated=await request(app).put(`/api/readings/${id}`).set('Authorization',`Bearer ${token}`).send(payload({glucose_value:120}));
  expect(updated.status).toBe(200);
  expect(updated.body.data.reading.glucose_value).toBe(120);
  expect((await request(app).delete(`/api/readings/${id}`).set('Authorization',`Bearer ${token}`)).status).toBe(200);
});
test('validates range, integer, date, slot and duplicate slot', async () => {
  const {token}=await createUser(); const auth={Authorization:`Bearer ${token}`};
  for (const value of [39,601,100.5]) expect((await request(app).post('/api/readings').set(auth).send(payload({glucose_value:value}))).status).toBe(400);
  expect((await request(app).post('/api/readings').set(auth).send(payload({time_slot:'snack'}))).status).toBe(400);
  const future=new Date(Date.now()+86400000).toISOString().slice(0,10);
  expect((await request(app).post('/api/readings').set(auth).send(payload({reading_date:future}))).status).toBe(400);
  expect((await request(app).post('/api/readings').set(auth).send(payload())).status).toBe(201);
  expect((await request(app).post('/api/readings').set(auth).send(payload())).status).toBe(409);
});
test('supports four slots and prevents cross-user access', async () => {
  const one=await createUser('one@example.com'); const two=await createUser('two@example.com');
  let id;
  for (const slot of ['morning_fasting','after_breakfast','after_lunch','after_dinner']) {
    const r=await request(app).post('/api/readings').set('Authorization',`Bearer ${one.token}`).send(payload({time_slot:slot}));
    expect(r.status).toBe(201); id=r.body.data.reading.id;
  }
  expect((await request(app).post('/api/readings').set('Authorization',`Bearer ${one.token}`).send(payload({time_slot:'morning_fasting',glucose_value:110}))).status).toBe(409);
  expect((await request(app).get(`/api/readings/${id}`).set('Authorization',`Bearer ${two.token}`)).status).toBe(404);
});
