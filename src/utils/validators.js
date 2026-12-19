export function validateUpiId(raw) {
  const value = (raw || '').trim();
  if (!value) {
    return { valid: false, error: 'Enter your UPI ID to continue.' };
  }
  const upiPattern = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;
  if (!upiPattern.test(value)) {
    return {
      valid: false,
      error: 'Enter a valid UPI ID (e.g., mayank@okicici).',
    };
  }
  return { valid: true, error: null };
}

export function stripDigits(value) {
  return (value || '').replace(/\D/g, '');
}

export function formatCardNumber(value) {
  const digits = stripDigits(value).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function detectCardNetwork(value) {
  const digits = stripDigits(value);
  if (!digits) return null;

  // Check RuPay prefixes first so overlapping 60/65/508/353/356 bins resolve cleanly
  if (/^(60|65|81|82|508|353|356)/.test(digits)) return 'RuPay';
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'Mastercard';
  }
  return null;
}

export function formatExpiry(value) {
  const digits = stripDigits(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function validateCard(card, now = new Date()) {
  const digits = stripDigits(card.number);
  const network = detectCardNetwork(digits);
  const errors = {};

  if (digits.length !== 16) {
    errors.number = 'Enter a 16-digit card number.';
  } else if (!network) {
    errors.number = 'Only Visa, Mastercard, or RuPay cards are supported.';
  }

  const expiryDigits = stripDigits(card.expiry);
  if (expiryDigits.length !== 4) {
    errors.expiry = 'Use MM/YY format.';
  } else {
    const month = Number(expiryDigits.slice(0, 2));
    const year = 2000 + Number(expiryDigits.slice(2, 4));
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    if (month < 1 || month > 12) {
      errors.expiry = 'Month must be between 01 and 12.';
    } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.expiry = 'This card has expired.';
    }
  }

  const cvvDigits = stripDigits(card.cvv);
  if (cvvDigits.length !== 3) {
    errors.cvv = 'Enter a 3-digit CVV.';
  }

  if (!(card.name || '').trim() || card.name.trim().length < 2) {
    errors.name = 'Enter the name printed on the card.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    network,
    errors,
  };
}

export function validateAddress(addr) {
  const errors = {};
  if (!(addr.fullName || '').trim() || addr.fullName.trim().length < 2) {
    errors.fullName = 'Enter recipient full name.';
  }
  const phone = stripDigits(addr.phone);
  if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!(addr.line1 || '').trim() || addr.line1.trim().length < 6) {
    errors.line1 = 'Enter house number, street, or locality.';
  }
  if (!(addr.city || '').trim()) {
    errors.city = 'Enter city.';
  }
  if (!(addr.state || '').trim()) {
    errors.state = 'Enter state.';
  }
  const pincode = stripDigits(addr.pincode);
  if (!/^[1-9]\d{5}$/.test(pincode)) {
    errors.pincode = 'Enter a valid 6-digit PIN code.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}