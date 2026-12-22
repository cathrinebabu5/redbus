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

    // The fix should ensure that the input is treated as a string, 
    // but since the requirement says the plan's status (400), 
    // we'll check if the implementation handles it.
    // Note: The current implementation in the PR (if it exists) should return 400 or 401.
    // The plan says 400 for an operator-object payload.
    expect(response.status).toBe(4ac00);
  });
});
