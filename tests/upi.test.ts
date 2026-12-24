import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildUpiId, formatCheckedDate, type Bank } from "../src/lib/upi.ts";

const banks: Bank[] = JSON.parse(
    readFileSync(new URL("../src/data/banks.json", import.meta.url), "utf8"),
);

function bank(id: string): Bank {
    const found = banks.find((b) => b.id === id);
    assert.ok(found, `${id} is missing from banks.json`);
    return found;
}

const expected = {
    sbi: [{ card: "4111 1111 1111 1111" }, "sbicard.4111111111111111@sbi"],
    idfc: [{ card: "4111111111111111" }, "4111111111111111.cc@idfcbank"],
    amex: [{ card: "378282246310005" }, "aebc378282246310005@sc"],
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
    assertRejected("sbi", { card: "4111-1111-1111-1111" });
    assertRejected("sbi", { card: "4111111111111111a" });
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

const luhnError = "That card number doesn't look right. Check each digit.";

test("a one digit typo in a full card number is rejected", () => {
    for (const id of ["sbi", "idfc"]) {
        assert.deepEqual(buildUpiId(bank(id), { card: "4111111111111112" }), { error: luhnError }, id);
    }
    assert.deepEqual(buildUpiId(bank("amex"), { card: "378282246310006" }), { error: luhnError });
});

test("two swapped neighbouring digits are rejected", () => {
    assert.ok("id" in buildUpiId(bank("sbi"), { card: "4012888888881881" }));
    // The first two digits, 4 and 0, swapped.
    assert.deepEqual(buildUpiId(bank("sbi"), { card: "0412888888881881" }), { error: luhnError });
});

test("a wrong length is reported as a length error, not a Luhn error", () => {
    assert.deepEqual(buildUpiId(bank("sbi"), { card: "411111111111112" }), {
        error: "Enter your 16-digit card number, using digits only.",
    });
    assert.deepEqual(buildUpiId(bank("amex"), { card: "4111111111111112" }), {
        error: "Enter your 15-digit card number, using digits only.",
    });
});

test("last 4 digits are not Luhn checked", () => {
    assert.ok("id" in buildUpiId(bank("axis"), { card: "1111", mobile: "9812345678" }));
});

test("mobiles with another country code are rejected", () => {
    for (const mobile of ["+65 9123 4567", "(+65) 9123 4567", "+91 12345678", "9812345678+"]) {
        assertRejected("axis", { card: "1212", mobile });
    }
});

test("mobiles with letters or other characters are rejected", () => {
    for (const mobile of ["98123abc45678", "9812345678a", "98123.45678"]) {
        assertRejected("axis", { card: "1212", mobile });
    }
});

test("mobiles may contain spaces, hyphens and brackets", () => {
    for (const mobile of ["(+91) 98123-45678", "098123 45678", " 98123-45678 "]) {
        assert.deepEqual(
            buildUpiId(bank("icici"), { card: "1212", mobile }),
            { id: "ccpay.98123456781212@icici" },
            mobile,
        );
    }
});

test("the checked date is formatted for the page", () => {
    assert.equal(formatCheckedDate("2026-12-24"), "24 Dec 2026");
    assert.equal(formatCheckedDate("2027-09-05"), "5 Sep 2027");
});
