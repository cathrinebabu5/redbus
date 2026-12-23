const request = require("supertest");

jest.mock("../models/route", () => ({ find: jest.fn() }));
jest.mock("../models/bus", () => ({ find: jest.fn() }));
jest.mock("../models/boooking", () => ({ find: jest.fn() }));
const Route = require("../models/route");
const Bus = require("../models/bus");
const Booking = require("../models/boooking");
const { app } = require("../app");

const leanExec = (value) => ({ lean: () => ({ exec: () => Promise.resolve(value) }) });

const blr = {
  _id: "r1",
  departureLocation: { name: "Bangalore" },
  arrivalLocation: { name: "Chennai" },
};
const del = {
  _id: "r2",
  departureLocation: { name: "Delhi" },
  arrivalLocation: { name: "Jaipur" },
};

describe("GET /v1/api/routes", () => {
  test("returns every route", async () => {
    Route.find.mockReturnValue(leanExec([blr, del]));
    const res = await request(app).get("/v1/api/routes");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([blr, del]);
  });
});

describe("GET /v1/api/routes/:departure/:arrival/:date", () => {
  beforeEach(() => {
    Route.find.mockReturnValue(leanExec([blr, del]));
    Bus.find.mockResolvedValue([
      { _id: "busA", routes: "r1" },
      { _id: "busB", routes: "r1" },
      { _id: "busC", routes: "r2" }, // different route, must be excluded
    ]);
    Booking.find.mockReturnValue(
      leanExec([
        { busId: "busA", departureDetails: { date: "2021-03-01" }, seats: ["A1", "A2"] },
        { busId: "busA", departureDetails: { date: "2021-03-01" }, seats: ["A3"] },
        { busId: "busA", departureDetails: { date: "2021-03-02" }, seats: ["B1"] }, // other date
        { busId: "busC", departureDetails: { date: "2021-03-01" }, seats: ["C1"] }, // other bus
      ])
    );
  });

  test("matches the route case-insensitively and returns only that route's buses", async () => {
    const res = await request(app).get("/v1/api/routes/BANGALORE/chennai/2021-03-01");
    expect(res.status).toBe(200);
    expect(res.body.route).toEqual(blr);
    expect(res.body.matchedBuses.map((b) => b._id)).toEqual(["busA", "busB"]);
  });

  test("aggregates booked seats per bus for the requested date only", async () => {
    const res = await request(app).get("/v1/api/routes/Bangalore/Chennai/2021-03-01");
    expect(res.body.busIdWithSeatsObj).toEqual({ busA: ["A1", "A2", "A3"], busB: [] });
  });

  test("a different date returns that date's seats", async () => {
    const res = await request(app).get("/v1/api/routes/Bangalore/Chennai/2021-03-02");
    expect(res.body.busIdWithSeatsObj).toEqual({ busA: ["B1"], busB: [] });
  });
});
