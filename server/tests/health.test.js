import { it, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';

beforeAll(async () => {
  await mongoose.connect('mongodb://127.0.0.1:27017/cata_test');
});

afterAll(async () => {
  await mongoose.disconnect();
});

it('GET /api/health devuelve 200 cuando MongoDB responde', async () => {
  await request(app).get('/api/health').expect(200, { status: 'ok', db: 'up' });
});
