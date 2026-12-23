const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

describe("MongoDB configuration", () => {
  const original = process.env.MONGODB_URI;
  afterEach(() => {
    if (original === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = original;
  });

  test("getMongoUri throws a clear error when MONGODB_URI is unset", () => {
    delete process.env.MONGODB_URI;
    const { getMongoUri } = require("../app");
    expect(() => getMongoUri()).toThrow("MONGODB_URI environment variable is not set");
  });

  test("connect() throws instead of connecting when MONGODB_URI is unset", async () => {
    delete process.env.MONGODB_URI;
    const spy = jest.spyOn(mongoose, "connect").mockResolvedValue();
    const { connect } = require("../app");
    expect(() => connect()).toThrow("MONGODB_URI");
    expect(spy).not.toHaveBeenCalled();
  });

  test("connect() passes MONGODB_URI to mongoose.connect", async () => {
    process.env.MONGODB_URI = "mongodb://localhost:27017/test";
    const spy = jest.spyOn(mongoose, "connect").mockResolvedValue();
    const { connect } = require("../app");
    await connect();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toBe("mongodb://localhost:27017/test");
    expect(spy.mock.calls[0][1]).toMatchObject({ useNewUrlParser: true, useUnifiedTopology: true });
  });

  test("importing the app does not start a server or connect to a database", () => {
    const spy = jest.spyOn(mongoose, "connect");
    jest.isolateModules(() => require("../app"));
    expect(spy).not.toHaveBeenCalled();
  });
});

describe("no committed credentials", () => {
  const root = path.join(__dirname, "..");
  const skip = new Set(["node_modules", "__tests__", "coverage"]);
  const files = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name) || entry.name === "package-lock.json") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full);
    }
  })(root);

  test("no source or config file embeds a mongodb URI with user:password", () => {
    const pattern = /mongodb(\+srv)?:\/\/[^\s"'`@/:]+:[^\s"'`@/]+@/;
    const offenders = files.filter(
      (f) => path.basename(f) !== ".env.example" && pattern.test(fs.readFileSync(f, "utf8"))
    );
    expect(offenders).toEqual([]);
  });

  test("config.env is not present in the tree", () => {
    expect(fs.existsSync(path.join(root, "config.env"))).toBe(false);
  });
});
