export function notFound(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const code = err.statusCode || err.status;

  const status =
    Number.isInteger(code) && code >= 400 && code <= 599 ? code : 500;

  // Avoid logging sensitive API credentials
  console.error("Request failed:", {
    name: err.name,
    status,
  });

  let message = "Something went wrong. Please try again.";

  if (status === 503) {
    message = "Service is temporarily unavailable. Please try again later.";
  } else if (status === 429) {
    message = "Too many requests. Please try again later.";
  } else if (status === 401) {
    message = "Authentication failed. Please log in again.";
  } else if (status === 403) {
    message = "Access denied.";
  } else if (status === 400) {
    message = "Invalid request.";
  } else if (status === 404) {
    message = "Requested resource not found.";
  }

  return res.status(status).json({ message });
}
