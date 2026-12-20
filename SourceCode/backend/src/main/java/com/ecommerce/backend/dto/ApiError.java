package com.ecommerce.backend.dto;

import java.time.Instant;
import java.util.Map;

/** The same error shape for every failure, so the frontend can always show error.message. */
public record ApiError(
        Instant timestamp, int status, String error, String message, String path,
        Map<String, String> fieldErrors) {
}
