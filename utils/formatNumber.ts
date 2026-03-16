export const formatToNigerianNumber = (input: string): string => {
  // Remove non-numeric characters
  const digits = input.replace(/\D/g, '');

  // Handle common cases
  if (digits.startsWith('0')) {
    return '+234' + digits.slice(1); // 08123456789 => +2348123456789
  } else if (digits.startsWith('234')) {
    return '+234' + digits.slice(3); // 2348123456789 => +2348123456789
  } else if (digits.length <= 10) {
    return '+234' + digits; // 8123456789 or 86344 => +2348123456789 or +23486344
  } else {
    return '+234' + digits.slice(-10); // fallback: take last 10 digits
  }
};
