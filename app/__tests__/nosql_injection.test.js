const request = require('supertest');
const { app } = require('../app');
const mongoose = require('mongoose');

describe('NoSQL Injection Vulnerability Test', () => {
  afterAll(async () => {
    await mongoose.disconnect();
  });

  it('should return 400 when email is an object (NoSQL injection attempt)', async () => {
    const response = await request(app)
      .post('/demo-login')
      .send({
        email: { "$gt": "" }
      });

    expect(response.status).toBe(400);
  });
});
