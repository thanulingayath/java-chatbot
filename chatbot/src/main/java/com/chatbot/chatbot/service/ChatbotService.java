package com.chatbot.chatbot.service;

import java.util.Set;

import org.springframework.stereotype.Service;

import com.chatbot.chatbot.model.KnowledgeQuestion;

@Service
public class ChatbotService {

	private static final Set<String> GREETINGS = Set.of(
			"hi", "hello", "hey", "hii", "hola",
			"good morning", "good afternoon", "good evening");

	private static final Set<String> THANKS = Set.of(
			"thanks", "thank you", "thx", "ty");

	private static final Set<String> FAREWELLS = Set.of(
			"bye", "goodbye", "see you");

	private final LocalKnowledgeService localKnowledgeService;
	private final InternetService internetService;
	private final GeminiService geminiService;

	public ChatbotService(LocalKnowledgeService localKnowledgeService, InternetService internetService,
			GeminiService geminiService) {

		this.localKnowledgeService = localKnowledgeService;
		this.internetService = internetService;
		this.geminiService = geminiService;
	}

	public String getAnswer(String question) {

		if (question == null || question.trim().isEmpty()) {
			return "Please enter a question.";
		}

		String normalized = question.toLowerCase().replaceAll("[^a-z0-9 ]", " ").trim().replaceAll("\\s+", " ");

		if (GREETINGS.contains(normalized)) {
			return "Hello! I'm your JavaForge AI Assistant. Ask me anything about Core Java, OOP, Collections, Multithreading, Exception Handling, JDBC, SQL, PostgreSQL, Servlets, JSP, Hibernate, JPA, Spring Framework, or Spring Boot.";
		}

		if (THANKS.contains(normalized)) {
			return "You're welcome! Let me know if you have any other Advanced Java questions.";
		}

		if (FAREWELLS.contains(normalized)) {
			return "Goodbye! Happy coding with Java.";
		}

		KnowledgeQuestion localResult = localKnowledgeService.searchKnowledge(question);

		if (localResult == null) {
			return "I can help with Core Java, OOP, Collections, Multithreading, Exception Handling, JDBC, SQL, PostgreSQL, Servlets, JSP, Hibernate, JPA, Spring Framework, and Spring Boot.";
		}

		if (internetService.isInternetAvailable()) {
			String geminiAnswer = geminiService.generateAnswer(question, localResult.getAnswer());
			if (geminiAnswer != null && !geminiAnswer.isBlank()) {
				return geminiAnswer;
			}
		}

		// Offline or Gemini fallback: return the stored local knowledge answer
		return localResult.getAnswer();
	}
}