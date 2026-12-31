package com.foodnova.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.foodnova.dto.LoginRequest;
import com.foodnova.dto.RegisterRequest;
import com.foodnova.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
@Validated
public class AuthController {

    @Autowired
    private AuthService authService;

    // ==========================
    // Register API
    // URL:
    // POST http://localhost:8080/api/auth/register
    // ==========================

    @PostMapping("/register")
    public ResponseEntity<String> register(
            @Valid @RequestBody RegisterRequest request) {

        String response = authService.register(request);

        return ResponseEntity.ok(response);
    }

    // ==========================
    // Login API
    // URL:
    // POST http://localhost:8080/api/auth/login
    // ==========================

    @PostMapping("/login")
    public ResponseEntity<String> login(
            @Valid @RequestBody LoginRequest request) {

        String response = authService.login(request);

        return ResponseEntity.ok(response);
    }

    // ==========================
    // Test API
    // URL:
    // GET http://localhost:8080/api/auth/test
    // ==========================

    @GetMapping("/test")
    public String test() {
        return "Food Nova Backend Running Successfully!";
    }

}