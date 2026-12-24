package com.chatbot.chatbot.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chatbot.chatbot.model.ChatRequest;
import com.chatbot.chatbot.model.ChatResponse;
import com.chatbot.chatbot.service.ChatbotService;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
	private final ChatbotService chatbotService;

	public ChatController(ChatbotService chatbotService) {
		this.chatbotService = chatbotService;
	}
	@PostMapping
	public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {

		String answer = chatbotService.getAnswer(request.getQuestion());

		return ResponseEntity.ok(new ChatResponse(answer));
	}
}
