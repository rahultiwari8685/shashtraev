import test from "node:test";
import assert from "node:assert/strict";

import {
  vehicleForm,
  vehiclePayload,
  bookingActions,
  articlePayload,
  taxonomyPayload,
} from "../src/domain.js";

// Valid four-wheeler test data

const valid = () => ({
  ...vehicleForm(),

  make: "BMW",
  model: "X1",

  body: "SUV",
  fuel: "Petrol",
  currency: "INR",

  price: "32800",
  photo: "https://example.com/car.jpg",
  year: "2022",
  km: "42800",
  doors: "5",
  dailyRate: "75",
  listingType: "both",

  images:
    "https://example.com/1.jpg\n\nhttps://example.com/2.jpg",
});

// Vehicle payload validation

test(
  "vehicle form converts numbers, trims and sends only accepted fields",
  () => {
    const p = vehiclePayload({
      ...valid(),

      status: "published",
      id: "bmw-x1",
      owner: "not-allowed",
    });

    assert.equal(p.price, 32800);
    assert.equal(p.km, 42800);
    assert.equal(p.year, 2022);
    assert.equal(p.doors, 5);
    assert.equal(p.dailyRate, 75);
    assert.equal(p.images.length, 2);
    assert.equal(p.currency, "INR");

    assert.equal("status" in p, false);
    assert.equal("owner" in p, false);
    assert.equal("id" in p, false);
  }
);

// Electric scooter validation

test(
  "electric scooter has zero doors and supports EV specifications",
  () => {
    const p = vehiclePayload({
      ...vehicleForm(),

      make: "ShashtraEV",
      model: "Test Scooter",

      body: "Electric Scooter",
      fuel: "Electric",
      currency: "INR",

      price: "85000",
      photo: "https://example.com/scooter.jpg",

      doors: "5",

      batteryCapacityKWh: "3.5",
      motorPowerKW: "2.5",
      rangeKm: "120",
      topSpeedKmph: "65",
      chargingTimeHours: "4",

      colors: "Red, Blue, Red",

      registrationRequired: "false",
      emiAvailable: "true",
      emiMonthly: "2500",
    });

    assert.equal(p.doors, 0);
    assert.equal(p.currency, "INR");

    assert.equal(p.batteryCapacityKWh, 3.5);
    assert.equal(p.motorPowerKW, 2.5);
    assert.equal(p.rangeKm, 120);
    assert.equal(p.topSpeedKmph, 65);
    assert.equal(p.chargingTimeHours, 4);

    assert.deepEqual(p.colors, ["Red", "Blue"]);

    assert.equal(p.registrationRequired, false);
    assert.equal(p.emiAvailable, true);
    assert.equal(p.emiMonthly, 2500);
  }
);

// Rental validation

test(
  "rental vehicle requires positive daily rate",
  () => {
    assert.throws(
      () =>
        vehiclePayload({
          ...valid(),
          dailyRate: "0",
        }),
      /positive daily rate/
    );
  }
);

// URL and decimal price validation

test(
  "invalid image URL and decimal amount rejected",
  () => {
    assert.throws(
      () =>
        vehiclePayload({
          ...valid(),
          photo: "javascript:alert(1)",
        }),
      /HTTP/
    );

    assert.throws(
      () =>
        vehiclePayload({
          ...valid(),
          price: "12.345",
        }),
      /decimal places/
    );
  }
);

// Booking status validation

test(
  "booking state transitions match backend UTC date restriction",
  () => {
    assert.deepEqual(
      bookingActions({
        status: "pending",
      }),
      ["confirmed", "cancelled"]
    );

    assert.deepEqual(
      bookingActions(
        {
          status: "confirmed",
          endDate: "2026-12-10",
        },
        "2026-12-09"
      ),
      ["cancelled"]
    );

    assert.deepEqual(
      bookingActions(
        {
          status: "confirmed",
          endDate: "2026-12-09",
        },
        "2026-12-09"
      ),
      ["completed", "cancelled"]
    );

    assert.deepEqual(
      bookingActions({
        status: "completed",
      }),
      []
    );
  }
);

// Brand and category validation

test(
  "taxonomy supports optional custom slug",
  () => {
    assert.deepEqual(
      taxonomyPayload({
        name: " BMW ",
        slug: "",
      }),
      {
        name: "BMW",
      }
    );

    assert.deepEqual(
      taxonomyPayload({
        name: " BMW ",
        slug: "bmw",
      }),
      {
        name: "BMW",
        slug: "bmw",
      }
    );

    assert.throws(
      () =>
        taxonomyPayload({
          name: "BMW",
          slug: "BAD slug",
        }),
      /lowercase/
    );
  }
);

// Article payload validation

test(
  "article payload matches allowed fields; blank optional image omitted",
  () => {
    assert.deepEqual(
      articlePayload({
        title: " New article ",
        text: " Body ",
        slug: "",
        photo: "",
        status: "draft",
      }),
      {
        title: "New article",
        text: "Body",
        status: "draft",
      }
    );
  }
);