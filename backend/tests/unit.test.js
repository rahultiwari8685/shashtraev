// import test from 'node:test';import assert from 'node:assert/strict';import {hashPassword,checkPassword,rentalDays,rentalTotal,slugify,escapeRegex} from '../src/lib/core.js';
// test('password hash is salted and verifiable',async()=>{const p='a sufficiently long password';const a=await hashPassword(p),b=await hashPassword(p);assert.notEqual(a,b);assert.equal(await checkPassword(p,a),true);assert.equal(await checkPassword('wrong',a),false);assert.equal(await checkPassword(p,'invalid'),false);});
// test('booking is end-exclusive and handles leap day',()=>assert.deepEqual(rentalDays('2028-02-28','2028-03-02','2028-02-28'),['2028-02-28','2028-02-29','2028-03-01']));
// test('invalid and reversed dates are rejected',()=>{for(const [a,b] of [['2027-02-30','2027-03-03'],['2027-01-01','2027-01-01'],['2027-01-02','2027-01-01'],['2027-01-01','2027-02-02'],['2026-12-31','2027-01-02']])assert.throws(()=>rentalDays(a,b,'2027-01-01'));});
// test('rate calculation uses cents',()=>assert.equal(rentalTotal(19.99,3),59.97));
// test('slugs and search patterns are safe',()=>{assert.equal(slugify('BMW X1 — 2022'),'bmw-x1-2022');assert.equal(slugify('a'.repeat(119)+' b').endsWith('-'),false);assert.equal(new RegExp(escapeRegex('A.*')).test('A.*'),true);assert.equal(new RegExp(escapeRegex('A.*')).test('ABC'),false);});


import test from "node:test";
import assert from "node:assert/strict";
import {
  hashPassword,
  checkPassword,
  rentalDays,
  rentalTotal,
  slugify,
  escapeRegex,
} from "../src/lib/core.js";
test("password hash is salted and verifiable", async () => {
  const p = "a sufficiently long password";
  const a = await hashPassword(p),
    b = await hashPassword(p);
  assert.notEqual(a, b);
  assert.equal(await checkPassword(p, a), true);
  assert.equal(await checkPassword("wrong", a), false);
  assert.equal(await checkPassword(p, "invalid"), false);
});
test("booking is end-exclusive and handles leap day", () =>
  assert.deepEqual(rentalDays("2028-02-28", "2028-03-02", "2028-02-28"), [
    "2028-02-28",
    "2028-02-29",
    "2028-03-01",
  ]));
test("invalid and reversed dates are rejected", () => {
  for (const [a, b] of [
    ["2027-02-30", "2027-03-03"],
    ["2027-01-01", "2027-01-01"],
    ["2027-01-02", "2027-01-01"],
    ["2027-01-01", "2027-02-02"],
    ["2026-12-31", "2027-01-02"],
  ])
    assert.throws(() => rentalDays(a, b, "2027-01-01"));
});
test("rate calculation uses cents", () =>
  assert.equal(rentalTotal(19.99, 3), 59.97));
test("slugs and search patterns are safe", () => {
  assert.equal(slugify("BMW X1 — 2022"), "bmw-x1-2022");
  assert.equal(slugify("a".repeat(119) + " b").endsWith("-"), false);
  assert.equal(new RegExp(escapeRegex("A.*")).test("A.*"), true);
  assert.equal(new RegExp(escapeRegex("A.*")).test("ABC"), false);
});
