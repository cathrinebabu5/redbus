const request = require("supertest");

jest.mock("../models/busservice", () => ({
  find: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));
const BusServices = require("../models/busservice");
const { app } = require("../app");

describe("/v1/api/busservice", () => {
  beforeEach(() => jest.spyOn(console, "log").mockImplementation(() => {}));
  afterEach(() => jest.restoreAllMocks());

  test("GET lists all bus services wrapped in { data }", async () => {
    BusServices.find.mockResolvedValue([{ _id: "b1" }, { _id: "b2" }]);
    const res = await request(app).get("/v1/api/busservice");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [{ _id: "b1" }, { _id: "b2" }] });
    expect(BusServices.find).toHaveBeenCalledWith({});
  });

  test("POST creates a bus service and responds 201", async () => {
    const payload = { name: "Volvo AC" };
    BusServices.create.mockResolvedValue({ _id: "b3", ...payload });
    const res = await request(app).post("/v1/api/busservice").send(payload);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ data: { _id: "b3", name: "Volvo AC" } });
    expect(BusServices.create).toHaveBeenCalledWith(payload);
  });

  test("GET /:id returns one bus service", async () => {
    BusServices.findById.mockResolvedValue({ _id: "b1", name: "X" });
    const res = await request(app).get("/v1/api/busservice/b1");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ _id: "b1", name: "X" });
    expect(BusServices.findById).toHaveBeenCalledWith("b1");
  });

  test("DELETE /:id deletes by id and responds 201 with the deleted doc", async () => {
    BusServices.findByIdAndDelete.mockResolvedValue({ _id: "b1" });
    const res = await request(app).delete("/v1/api/busservice/b1");
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ data: { _id: "b1" } });
    expect(BusServices.findByIdAndDelete).toHaveBeenCalledWith("b1");
  });
});
