package com.chatbot.chatbot.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chatbot.chatbot.dto.LoginRequest;
import com.chatbot.chatbot.dto.RegisterRequest;
import com.chatbot.chatbot.entity.User;
import com.chatbot.chatbot.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/register")
	public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest request) {
		String response = authService.registerUser(request);
		if (response.equals("Email is already registered")) {
			return ResponseEntity.badRequest().body(response);
		}
		return ResponseEntity.ok(response);
	}

	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody LoginRequest request) {
		String response = authService.loginUser(request);
		if (response.equals("Login successful")) {
			User user = authService.findByEmail(request.getEmail());
			return ResponseEntity.ok(Map.of(
					"message", response,
					"name", user != null && user.getName() != null ? user.getName() : "",
					"email", user != null && user.getEmail() != null ? user.getEmail() : request.getEmail(),
					"role", user != null && user.getRole() != null ? user.getRole() : "USER"));
		}
		return ResponseEntity.badRequest().body(response);
	}
}
