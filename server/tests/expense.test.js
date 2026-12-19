const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

afterEach(async () => {
  await Expense.deleteMany({});
});

const valid = { title: 'Lunch', amount: 250, category: 'Food', date: '2026-03-10' };

describe('POST /api/expenses', () => {
  it('creates an expense', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Lunch');
    expect(await Expense.countDocuments()).toBe(1);
  });

  it('rejects a negative amount', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, amount: -5 });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('amount');
  });

  it('rejects a missing title and an invalid category', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: 10, category: 'Gold' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'category']));
  });

  it('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  beforeEach(async () => {
    await Expense.create([
      valid,
      { title: 'Bus', amount: 40, category: 'Travel', date: '2026-03-12' },
      { title: 'Rent', amount: 9000, category: 'Bills', date: '2026-04-01' },
    ]);
  });

  it('filters by category', async () => {
    const res = await request(app).get('/api/expenses?category=Travel');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Bus');
  });

  it('filters by month', async () => {
    const res = await request(app).get('/api/expenses?month=2026-03');
    expect(res.body.data).toHaveLength(2);
  });

  it('filters year 0099 without treating it as 1999', async () => {
    const year0099 = new Date(0);
    year0099.setUTCFullYear(99, 2, 15);
    await Expense.create([
      { ...valid, title: 'Year 0099', date: year0099 },
      { ...valid, title: 'Year 1999', date: '1999-03-15' },
    ]);

    const res = await request(app).get('/api/expenses?month=0099-03');
    expect(res.body.data.map((expense) => expense.title)).toEqual(['Year 0099']);
  });

  it('rejects a bad month format', async () => {
    const res = await request(app).get('/api/expenses?month=March');
    expect(res.status).toBe(400);
  });

  it('paginates results', async () => {
    const res = await request(app).get('/api/expenses?limit=2&page=2');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination).toMatchObject({ page: 2, total: 3, pages: 2 });
  });

  it('caps the limit at 100', async () => {
    const res = await request(app).get('/api/expenses?limit=101');
    expect(res.body.pagination.limit).toBe(100);
    expect(res.body.data).toHaveLength(3);
  });

  it('returns an empty list for a page beyond the last page', async () => {
    const res = await request(app).get('/api/expenses?limit=2&page=3');
    expect(res.body.data).toEqual([]);
    expect(res.body.pagination).toMatchObject({ page: 3, total: 3, pages: 2 });
  });

  it('includes an expense from the last day of the month in that month filter', async () => {
    await Expense.create({ ...valid, title: 'Month end', date: '2026-03-31' });
    const res = await request(app).get('/api/expenses?month=2026-03');
    expect(res.body.data.map((expense) => expense.title)).toEqual(
      expect.arrayContaining(['Lunch', 'Bus', 'Month end'])
    );
  });

  it('sorts by date or amount in either direction and defaults to newest first', async () => {
    const newest = await request(app).get('/api/expenses');
    expect(newest.body.data.map((expense) => expense.title)).toEqual(['Rent', 'Bus', 'Lunch']);

    const oldest = await request(app).get('/api/expenses?sortBy=date&order=asc');
    expect(oldest.body.data.map((expense) => expense.title)).toEqual(['Lunch', 'Bus', 'Rent']);

    const lowest = await request(app).get('/api/expenses?sortBy=amount&order=asc');
    expect(lowest.body.data.map((expense) => expense.title)).toEqual(['Bus', 'Lunch', 'Rent']);

    const highest = await request(app).get('/api/expenses?sortBy=amount&order=desc');
    expect(highest.body.data.map((expense) => expense.title)).toEqual(['Rent', 'Lunch', 'Bus']);
  });

  it('rejects invalid sorting parameters', async () => {
    expect((await request(app).get('/api/expenses?sortBy=title')).status).toBe(400);
    expect((await request(app).get('/api/expenses?order=sideways')).status).toBe(400);
  });
});

describe('GET/PUT/DELETE /api/expenses/:id', () => {
  it('returns 400 for an invalid id and 404 for a missing one', async () => {
    expect((await request(app).get('/api/expenses/123')).status).toBe(400);
    const missing = new mongoose.Types.ObjectId();
    expect((await request(app).get(`/api/expenses/${missing}`)).status).toBe(404);
  });

  it('updates and validates on update', async () => {
    const created = await Expense.create(valid);
    const ok = await request(app).put(`/api/expenses/${created._id}`).send({ amount: 300 });
    expect(ok.status).toBe(200);
    expect(ok.body.data.amount).toBe(300);

    const bad = await request(app).put(`/api/expenses/${created._id}`).send({ amount: 0 });
    expect(bad.status).toBe(400);
  });

  it('deletes an expense', async () => {
    const created = await Expense.create(valid);
    const res = await request(app).delete(`/api/expenses/${created._id}`);
    expect(res.status).toBe(200);
    expect(await Expense.countDocuments()).toBe(0);
  });
});

describe('GET /api/expenses/summary', () => {
  it('returns totals per category', async () => {
    await Expense.create([
      valid,
      { title: 'Dinner', amount: 150, category: 'Food', date: '2026-03-11' },
      { title: 'Bus', amount: 40, category: 'Travel', date: '2026-03-12' },
    ]);
    const res = await request(app).get('/api/expenses/summary?month=2026-03');
    expect(res.body.data.total).toBe(440);
    expect(res.body.data.byCategory[0]).toMatchObject({ category: 'Food', total: 400, count: 2 });
  });

  it('returns zeros when there is no data', async () => {
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.data).toMatchObject({ total: 0, count: 0, byCategory: [] });
  });
});

describe('unknown routes', () => {
  it('returns a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
