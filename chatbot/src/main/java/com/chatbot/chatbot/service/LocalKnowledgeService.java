package com.chatbot.chatbot.service;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Service;

import com.chatbot.chatbot.model.KnowledgeFile;
import com.chatbot.chatbot.model.KnowledgeQuestion;

import tools.jackson.databind.ObjectMapper;

@Service
public class LocalKnowledgeService {

	private static final Set<String> STOP_WORDS = Set.of(
			"what", "when", "where", "which", "who", "whom", "whose", "why", "how",
			"the", "and", "for", "are", "was", "were", "will", "would", "should", "could",
			"can", "may", "might", "must", "does", "did", "has", "have", "had",
			"with", "from", "this", "that", "these", "those", "into", "about",
			"explain", "tell", "define", "give", "show", "please", "you", "your",
			"java", "between", "not", "but", "all", "any", "some", "more", "most",
			"its", "their", "there", "then", "than", "use", "used", "using", "purpose",
			"different", "main", "types");

	private static final Set<String> SHORT_TECH_TERMS = Set.of(
			"di", "io", "gc", "el", "pk", "fk", "l1", "l2");

	private final ObjectMapper objectMapper;
	private volatile List<KnowledgeQuestion> cachedQuestions;

	public LocalKnowledgeService(ObjectMapper objectMapper) {
		this.objectMapper = objectMapper;
	}

	public KnowledgeQuestion searchKnowledge(String userQuestion) {

		if (userQuestion == null || userQuestion.trim().isEmpty()) {
			return null;
		}

		List<KnowledgeQuestion> questions = getQuestions();
		Set<String> userWords = extractWords(userQuestion);

		if (userWords.isEmpty()) {
			return null;
		}

		KnowledgeQuestion bestMatch = null;
		int highestScore = 0;
		double highestRatio = 0.0;

		for (KnowledgeQuestion question : questions) {
			if (question == null || question.getQuestion() == null) {
				continue;
			}

			Set<String> storedWords = extractWords(question.getQuestion());
			if (storedWords.isEmpty()) {
				continue;
			}

			int score = calculateScore(userWords, storedWords);
			if (score == 0) {
				continue;
			}

			double ratio = (double) score / storedWords.size();

			if (score > highestScore || (score == highestScore && ratio > highestRatio)) {
				highestScore = score;
				highestRatio = ratio;
				bestMatch = question;
			}
		}

		return bestMatch;
	}

	private List<KnowledgeQuestion> getQuestions() {
		List<KnowledgeQuestion> current = cachedQuestions;
		if (current != null) {
			return current;
		}

		synchronized (this) {
			if (cachedQuestions == null) {
				cachedQuestions = loadKnowledgeFiles();
			}
			return cachedQuestions;
		}
	}

	private List<KnowledgeQuestion> loadKnowledgeFiles() {
		List<KnowledgeQuestion> loaded = new ArrayList<>();

		try {
			PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
			Resource[] resources = resolver.getResources("classpath*:knowledge/advanced-java/*.json");

			for (Resource resource : resources) {
				try {
					if (!resource.exists() || resource.contentLength() == 0) {
						continue;
					}

					try (InputStream inputStream = resource.getInputStream()) {
						KnowledgeFile knowledgeFile = objectMapper.readValue(inputStream, KnowledgeFile.class);
						if (knowledgeFile != null && knowledgeFile.getQuestions() != null) {
							loaded.addAll(knowledgeFile.getQuestions());
						}
					}
				} catch (Exception e) {
					System.err.println("Error reading knowledge file " + resource.getFilename() + ": " + e.getMessage());
				}
			}
		} catch (Exception e) {
			System.err.println("Error scanning knowledge files: " + e.getMessage());
		}

		return loaded;
	}

	private Set<String> extractWords(String text) {

		String cleanedText = text.toLowerCase().replaceAll("[^a-z0-9 ]", " ");

		Set<String> words = new HashSet<>();

		Arrays.stream(cleanedText.split("\\s+"))
				.map(word -> (word.equals("vs") || word.equals("versus")) ? "difference" : word)
				.filter(word -> (word.length() > 2 || SHORT_TECH_TERMS.contains(word)) && !STOP_WORDS.contains(word))
				.forEach(words::add);

		return words;
	}

	private int calculateScore(Set<String> userWords, Set<String> storedWords) {

		int score = 0;

		for (String word : userWords) {
			if (storedWords.contains(word)) {
				score++;
			}
		}

		return score;
	}
}