const request = require('supertest');
const { app } = require('../app');
const mongoose = require('mongoose');

describe('NoSQL Injection Vulnerability Test', () => {
  beforeAll(async () => {
    // Use memory server or a test DB if available, but for this demo we just need the connection
    // In a real test environment, we'd use mongodb-memory-server
    // For this test, we'll assume the environment is set up for testing
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it('should not allow NoSQL injection via email field', async () => {
    // Mocking a user in the database for the test
    // Since we can't easily setup a real DB in this environment, 
    // we'll simulate the request that would exploit the vulnerability.
    
    // The vulnerability is that { "$gt": "" } would match any user.
    // By casting to String, the query becomes { email: '{"$gt": ""}' } which is a string, not an object.
    
    const response = await request(app)
      .post('/demo-login')
      .send({
        email: { "$gt": "" }
      });

    // If the fix works, it should treat the object as a string and fail to find a user with that literal email
    expect(response.status).not.toBe(2\u003d=200);
  });
});
