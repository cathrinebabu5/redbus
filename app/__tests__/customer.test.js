const request = require("supertest");

jest.mock("../models/customer", () => ({ findOne: jest.fn(), create: jest.fn() }));
const Customer = require("../models/customer");
const { app } = require("../app");

const findOneReturns = (value) =>
  Customer.findOne.mockReturnValue({ lean: () => ({ exec: () => Promise.resolve(value) }) });

describe("POST /v1/api/customers", () => {
  test("returns the existing customer and does not create a duplicate", async () => {
    const existing = { _id: "c1", name: "Asha", email: "asha@example.com" };
    findOneReturns(existing);

    const res = await request(app).post("/v1/api/customers").send({ name: "Asha", email: "asha@example.com" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(existing);
    expect(Customer.findOne).toHaveBeenCalledWith({ email: "asha@example.com" });
    expect(Customer.create).not.toHaveBeenCalled();
  });

  test("creates and returns a new customer when the email is unknown", async () => {
    findOneReturns(null);
    const body = { name: "Ravi", email: "ravi@example.com" };
    Customer.create.mockResolvedValue({ _id: "c2", ...body });

    const res = await request(app).post("/v1/api/customers").send(body);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ _id: "c2", ...body });
    expect(Customer.create).toHaveBeenCalledWith(body);
  });
});
