const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

export const verifyEmail = async () => {
  await delay();
  return { success: true };
};

export const resendCode = async () => {
  await delay();
  return { success: true };
};