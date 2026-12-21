// Dependency-free option validation shared by the HTTP runner and the standalone
// local preview. Keeping this separate from input.mjs means an unprepared engine
// (no installed runner dependencies) can still report a clean exit code 4.
export const INPUT_LIMIT = 10_000_000;
export const OUTPUT_LIMIT = 20 * 1024 * 1024;
export const FILE_LIMIT = 750;
export const PAID_INPUT_LIMIT = 1_073_741_824;
export const PAID_OUTPUT_LIMIT = 1_073_741_824;
export const PAID_FILE_LIMIT = 10_000;

export function limitsForPlan(plan) {
  if (plan === 'paid') {
    return {
      inputLimit: PAID_INPUT_LIMIT,
      outputLimit: PAID_OUTPUT_LIMIT,
      fileLimit: PAID_FILE_LIMIT,
    };
  }
  return {
    inputLimit: INPUT_LIMIT,
    outputLimit: OUTPUT_LIMIT,
    fileLimit: FILE_LIMIT,
  };
}

export function validBaseUrl(value) {
  if (!value || value.length > 512 || !/^[a-z0-9.-]+(?::[0-9]{1,5})?(?:\/[a-z0-9_-]+)*$/i.test(value)) return false;
  try {
    const url = new URL(`https://${value}`);
    return url.port !== '0' && url.hostname.split('.').every(label =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
  } catch { return false; }
}

export function validTitle(value) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 80 && !/[\x00-\x1f\x7f]/.test(value);
}

export function validPlan(value) {
  return value === 'free' || value === 'paid';
}
