"""Numbers to spoken Indian English: lakh/crore grouping, rupees, percentages, years, ordinals."""
import re

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def _below_100(n: int) -> str:
    if n < 20:
        return ONES[n]
    t, o = divmod(n, 10)
    return TENS[t] + ("-" + ONES[o] if o else "")


def _below_1000(n: int) -> str:
    h, r = divmod(n, 100)
    if not h:
        return _below_100(r)
    return ONES[h] + " hundred" + (" and " + _below_100(r) if r else "")


def indian_words(n: int) -> str:
    """1,00,000 -> 'one lakh'; 2389 -> 'two thousand three hundred and eighty-nine'."""
    if n < 0:
        return "minus " + indian_words(-n)
    if n == 0:
        return "zero"
    parts = []
    crore, n = divmod(n, 10_000_000)
    lakh, n = divmod(n, 100_000)
    thousand, n = divmod(n, 1000)
    if crore:
        parts.append(indian_words(crore) + " crore")
    if lakh:
        parts.append(_below_100(lakh) + " lakh")
    if thousand:
        parts.append(_below_100(thousand) + " thousand")
    if n:
        if parts and n < 100:
            parts.append("and " + _below_100(n))
        else:
            parts.append(_below_1000(n))
    return " ".join(parts)


def decimal_words(s: str) -> str:
    whole, _, frac = s.partition(".")
    out = indian_words(int(whole or 0))
    if frac:
        out += " point " + " ".join(ONES[int(d)] for d in frac)
    return out


def year_words(y: int) -> str:
    if 2000 <= y <= 2009:
        return indian_words(y)
    hi, lo = divmod(y, 100)
    return _below_100(hi) + " " + ("hundred" if lo == 0 else ("oh " + ONES[lo] if lo < 10 else _below_100(lo)))


ORD = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth", "nine": "ninth", "twelve": "twelfth"}


def ordinal_words(n: int) -> str:
    w = indian_words(n)
    head, _, last = w.rpartition(" ")
    last_parts = last.split("-")
    tail = last_parts[-1]
    if tail in ORD:
        tail = ORD[tail]
    elif tail.endswith("y"):
        tail = tail[:-1] + "ieth"
    else:
        tail += "th"
    last_parts[-1] = tail
    return (head + " " if head else "") + "-".join(last_parts)


NUM = r"\d[\d,]*(?:\.\d+)?"


def _num(s: str) -> str:
    s = s.replace(",", "")
    return decimal_words(s) if "." in s else indian_words(int(s))


def speak_numbers(text: str) -> str:
    # ₹1,00,000 / Rs. 299 / INR 500 (with optional lakh/crore after)
    def rupees(m):
        amount, unit = m.group(1), m.group(2)
        words = _num(amount)
        if unit:
            return f"{words} {unit.strip().lower()} rupees"
        return f"{words} rupee" + ("" if amount.replace(',', '') in ("1", "1.0") else "s")

    text = re.sub(rf"(?:₹|\bRs\.?\s?|\bINR\s?)\s*({NUM})(\s*(?:lakh|crore|thousand)\b)?", rupees, text, flags=re.I)
    text = re.sub(rf"({NUM})\s?%", lambda m: _num(m.group(1)) + " percent", text)
    text = re.sub(r"\b(\d{1,3})(st|nd|rd|th)\b", lambda m: ordinal_words(int(m.group(1))), text)
    # years: 4 digits 1900-2099 not followed by more digits or commas
    text = re.sub(r"\b(19\d{2}|20\d{2})\b(?!,\d|\d)", lambda m: year_words(int(m.group(1))), text)
    text = re.sub(rf"\b{NUM}\b", lambda m: _num(m.group(0)), text)
    return text
