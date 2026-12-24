import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildUpiId, type Bank } from "../src/lib/upi.ts";

const banks: Bank[] = JSON.parse(
    readFileSync(new URL("../src/data/banks.json", import.meta.url), "utf8"),
);

function bank(id: string): Bank {
    const found = banks.find((b) => b.id === id);
    assert.ok(found, `${id} is missing from banks.json`);
    return found;
}

const expected = {
    sbi: [{ card: "4123 4567 8901 2345" }, "sbicard.4123456789012345@sbi"],
    idfc: [{ card: "4123456789012345" }, "4123456789012345.cc@idfcbank"],
    amex: [{ card: "371234567890123" }, "aebc371234567890123@sc"],
    axis: [{ card: "1212", mobile: "9812345678" }, "cc.9198123456781212@axisbank"],
    icici: [{ card: "1212", mobile: "9812345678" }, "ccpay.98123456781212@icici"],
    au: [{ card: "1212", mobile: "9812345678" }, "aucc.98123456781212@aubank"],
} as const;

function assertRejected(id: string, input: { card: string; mobile?: string }) {
    const result = buildUpiId(bank(id), input);
    const label = `${id} ${JSON.stringify(input)}`;
    assert.ok("error" in result && result.error, label);
    assert.ok(!("id" in result), label);
}

test("each bank produces its documented ID", () => {
    for (const [id, [input, upi]] of Object.entries(expected)) {
        assert.deepEqual(buildUpiId(bank(id), input), { id: upi }, id);
    }
});

test("only banks with an official source are offered", () => {
    assert.deepEqual(banks.map((b) => b.id).sort(), Object.keys(expected).sort());
    for (const b of banks) {
        assert.equal(new URL(b.source).protocol, "https:", b.id);
        assert.equal(b.checked, "2026-12-24", b.id);
    }
});

test("wrong card lengths are rejected", () => {
    assertRejected("amex", { card: "3712345678901234" });
    assertRejected("sbi", { card: "412345678901234" });
    assertRejected("sbi", { card: "41234567890123456" });
    assertRejected("axis", { card: "121", mobile: "9812345678" });
    assertRejected("axis", { card: "12123", mobile: "9812345678" });
});

test("cards with anything other than digits and spaces are rejected", () => {
    assertRejected("sbi", { card: "4123-4567-8901-2345" });
    assertRejected("sbi", { card: "4123456789012345a" });
    assertRejected("icici", { card: "12a2", mobile: "9812345678" });
});

test("+91 and leading 0 are removed from mobiles", () => {
    for (const mobile of ["+91 98123 45678", "919812345678", "09812345678"]) {
        assert.deepEqual(
            buildUpiId(bank("axis"), { card: "1212", mobile }),
            { id: "cc.9198123456781212@axisbank" },
            mobile,
        );
    }
});

test("a 10 digit mobile starting 91 is kept whole", () => {
    assert.deepEqual(
        buildUpiId(bank("icici"), { card: "1212", mobile: "9112345678" }),
        { id: "ccpay.91123456781212@icici" },
    );
});

test("mobiles not starting 6 to 9 are rejected", () => {
    assertRejected("axis", { card: "1212", mobile: "1234567890" });
});

test("mobiles of the wrong length are rejected", () => {
    for (const mobile of ["981234567", "98123456789", "+91 98123 456789", ""]) {
        assertRejected("au", { card: "1212", mobile });
    }
    assertRejected("au", { card: "1212" });
});
