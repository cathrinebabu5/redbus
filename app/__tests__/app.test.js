const request = require("supertest");
const { app } = require("../app");

describe("express app", () => {
  test("unknown routes return 404", async () => {
    const res = await request(app).get("/v1/api/does-not-exist");
    expect(res.status).toBe(404);
  });

  test("registers the expected API routes", () => {
    const registered = [];
    const collect = (stack) =>
      stack.forEach((layer) => {
        if (layer.route) {
          Object.keys(layer.route.methods).forEach((m) =>
            registered.push(`${m.toUpperCase()} ${layer.route.path}`)
          );
        } else if (layer.handle && layer.handle.stack) collect(layer.handle.stack);
      });
    collect(app._router.stack);
    expect(registered).toEqual(
      expect.arrayContaining([
        "POST /v1/api/stripe-payments",
        "POST /v1/api/customers",
        "GET /v1/api/routes",
        "GET /v1/api/routes/:departure/:arrival/:date",
        "POST /v1/api/booking",
        "GET /v1/api/booking/:id",
        "POST /v1/api/bookingHire",
        "GET /v1/api/bookingHire/:email",
        "GET /v1/api/busservice",
        "POST /v1/api/busservice",
        "GET /v1/api/busservice/:id",
        "DELETE /v1/api/busservice/:id",
      ])
    );
  });
});
