/**
 * Handles unmatched routes with a JSON 404 response.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
  });
}

/**
 * Centralized JSON error handler.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Invalid JSON payload.",
    });
  }

  const status = err.status || err.statusCode || 500;
  const isServerError = status >= 500;

  if (isServerError && process.env.NODE_ENV !== "test") {
    console.error(err);
  }

  return res.status(status).json({
    error: isServerError ? "Internal Server Error" : "Request Error",
    message: isServerError ? "An unexpected error occurred." : err.message,
  });
}
