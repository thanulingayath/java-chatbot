package com.chatbot.chatbot.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.chatbot.chatbot.dto.LoginRequest;
import com.chatbot.chatbot.dto.RegisterRequest;
import com.chatbot.chatbot.entity.User;
import com.chatbot.chatbot.repository.UserRepository;

@Service
public class AuthService {
	private final UserRepository userRepository;

	private final BCryptPasswordEncoder passwordEncoder;

	public AuthService(UserRepository userRepository) {
		this.userRepository = userRepository;
		this.passwordEncoder = new BCryptPasswordEncoder();
	}

	public String registerUser(RegisterRequest request) {
		if (userRepository.existsByEmail(request.getEmail())) {
			return "Email is already registered";
		}
		String encryptedPassword = passwordEncoder.encode(request.getPassword());
		User user = new User();
		user.setName(request.getName());
		user.setEmail(request.getEmail());
		user.setPassword(encryptedPassword);
		user.setRole("USER");

		userRepository.save(user);
		return "Registration successful";
	}

	public String loginUser(LoginRequest request) {
		User user = userRepository.findByEmail(request.getEmail()).orElse(null);
		if (user == null) {
			return "Email not registered";
		}
		if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
			return "Invalid password";
		}
		return "Login successful";
	}

	public User findByEmail(String email) {
		return userRepository.findByEmail(email).orElse(null);
	}

}
