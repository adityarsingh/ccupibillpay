export interface Bank {
    id: string;
    name: string;
    handle: string;
    format: string;
    example: string;
    inputType: string;
    prefix?: string;
    suffix?: string;
    source: string;
    checked: string;
}

export type UpiResult = { id: string } | { error: string };

// A wrong ID can send money to the wrong place, so bad input is rejected, never trimmed to fit.
export function buildUpiId(bank: Bank, input: { card: string; mobile?: string }): UpiResult {
    const card = input.card.replace(/\s/g, "");
    const lastFourOnly = bank.inputType === "mobile_last4";
    const length = lastFourOnly ? 4 : bank.id === "amex" ? 15 : 16;

    if (!/^\d+$/.test(card) || card.length !== length) {
        return {
            error: lastFourOnly
                ? "Enter exactly the last 4 digits of your card."
                : `Enter your ${length}-digit card number, using digits only.`,
        };
    }

    if (!lastFourOnly && !passesLuhn(card)) {
        return { error: "That card number doesn't look right. Check each digit." };
    }

    let digits = card;
    if (lastFourOnly) {
        const mobile = normaliseMobile(input.mobile ?? "");
        if (!mobile) {
            return { error: "Enter a 10-digit Indian mobile number that starts with 6, 7, 8 or 9." };
        }
        digits = mobile + card;
    }

    return { id: `${bank.prefix ?? ""}${digits}${bank.suffix ?? ""}${bank.handle}` };
}

function passesLuhn(digits: string): boolean {
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
        let n = Number(digits[digits.length - 1 - i]);
        if (i % 2 === 1) n = n > 4 ? n * 2 - 9 : n * 2;
        sum += n;
    }
    return sum % 10 === 0;
}

function normaliseMobile(value: string): string | null {
    const compact = value.replace(/[\s()-]/g, "");
    if (!/^\+?\d+$/.test(compact)) return null;

    let digits = compact.replace("+", "");
    // With a "+", the first digits are a country code, and only India's will do.
    if (compact.startsWith("+") && !(digits.length === 12 && digits.startsWith("91"))) return null;
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Formatted by hand so the server and the browser cannot render it differently.
export function formatCheckedDate(isoDate: string): string {
    const [year, month, day] = isoDate.split("-").map(Number);
    return `${day} ${months[month - 1]} ${year}`;
}
