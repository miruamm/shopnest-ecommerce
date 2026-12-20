package com.ecommerce.backend.exception;

import org.springframework.http.HttpStatus;

/** A rule of the shop was broken, e.g. not enough stock. */
public class BusinessException extends RuntimeException {

    private final HttpStatus status;

    public BusinessException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
