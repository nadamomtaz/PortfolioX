const httpError = (status, message) =>
  Object.assign(new Error(message), { status });

const sendError = (res, error, fallback) => {
  if (error.status) {
    return res
      .status(error.status)
      .json({ success: false, message: error.message });
  }
  console.error('Coach error:', error);
  return res.status(500).json({ success: false, message: fallback });
};

module.exports = { httpError, sendError };