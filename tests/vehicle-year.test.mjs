import assert from "node:assert/strict";
import { test } from "node:test";

test("year validation uses the request clock, not the worker startup clock", async () => {
  const RealDate = globalThis.Date;
  let vehicleYear;
  try {
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [0])); }
      static now() { return 0; }
    };
    ({ vehicleYear } = await import("../lib/vehicle-year.ts"));
  } finally {
    globalThis.Date = RealDate;
  }
  const currentYear = new RealDate().getUTCFullYear();
  for (const year of [1900, 1972, 2018, 2023, currentYear, currentYear + 2]) {
    assert.equal(vehicleYear.safeParse(year).success, true, `Accept ${year}`);
  }
  for (const year of [1899, 2018.5, currentYear + 3, NaN, "2018"]) {
    assert.equal(vehicleYear.safeParse(year).success, false, `Reject ${year}`);
  }
  const rejected = vehicleYear.safeParse(currentYear + 3);
  assert.ok(rejected.error.issues[0].message.includes(String(currentYear + 2)));
});
