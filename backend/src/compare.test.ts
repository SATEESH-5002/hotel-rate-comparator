import test from "node:test";
import assert from "node:assert/strict";
import { chooseCheapest } from "./compare";
import type { Hotel } from "./types";

const a: Hotel = { hotelId: "A1", name: "A Hotel", price: 4500, supplier: "Supplier A" };
const b: Hotel = { hotelId: "B1", name: "B Hotel", price: 4000, supplier: "Supplier B" };

test("selects Supplier A when A is cheaper", () => {
  assert.equal(chooseCheapest([a, { ...b, price: 5000 }])?.supplier, "Supplier A");
});

test("selects Supplier B when B is cheaper", () => {
  assert.equal(chooseCheapest([a, b])?.supplier, "Supplier B");
});

test("uses Supplier A deterministically for equal rates", () => {
  assert.equal(chooseCheapest([a, { ...b, price: a.price }])?.supplier, "Supplier A");
});

test("returns null when both suppliers have no result", () => {
  assert.equal(chooseCheapest([null, null]), null);
});

test("uses the available supplier result", () => {
  assert.equal(chooseCheapest([null, b])?.supplier, "Supplier B");
});
