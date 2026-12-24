package com.chatbot.chatbot.service;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

@Service
public class GeminiService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.model}")
    private String model;

    public GeminiService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(3));
        requestFactory.setReadTimeout(Duration.ofSeconds(10));
        this.restClient = RestClient.builder().requestFactory(requestFactory).build();
    }

    public String generateAnswer(String userQuestion, String localAnswer) {

        String cleanedApiKey = apiKey == null ? "" : apiKey.trim();
        if (cleanedApiKey.isEmpty()) {
            System.err.println("GEMINI_API_KEY is not set; skipping Gemini call and using local knowledge fallback.");
            return null;
        }

        try {
            String prompt;

            if (localAnswer != null) {

                prompt = """
                        You are a helpful Java & Spring Boot tutor.

                        Answer the user's question accurately and clearly using ONLY the information provided in the stored database answer below.
                        Formatting rules:
                        - Keep the answer balanced: neither too short nor overly long (clear, easy to understand, straight to the point).
                        - Start with a 1-2 sentence plain-English summary.
                        - Follow with clean bullet points, a compact Markdown table (for comparisons), or a short fenced code block if present in the source.
                        - End with a 1-line practical tip when relevant.
                        - Do NOT invent facts outside the stored database answer.

                        Stored Database Answer:
                        %s

                        User Question:
                        %s
                        """.formatted(localAnswer, userQuestion);

            } else {

                prompt = """
                        You are an Advanced Java tutor.
                        If you do not have a stored database reference for this question, answer strictly: "I can help with advanced java related questions".

                        User question:
                        %s
                        """.formatted(userQuestion);
            }

            ObjectNode requestBody = objectMapper.createObjectNode();

            ArrayNode contents = requestBody.putArray("contents");
            ObjectNode content = contents.addObject();
            ArrayNode parts = content.putArray("parts");

            ObjectNode textPart = parts.addObject();
            textPart.put("text", prompt);

            String jsonBody = objectMapper.writeValueAsString(requestBody);

            String url =
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                            + model.trim()
                            + ":generateContent";

            String response = restClient
                    .post()
                    .uri(url)
                    .header("x-goog-api-key", cleanedApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(jsonBody)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(response);

            JsonNode answerNode = root
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");

            if (!answerNode.isMissingNode() && !answerNode.isNull()) {
                String answer = answerNode.asString();
                if (answer != null && !answer.isBlank()) {
                    return answer.trim();
                }
            }

            System.err.println("Gemini API returned an empty answer for model: " + model);
            return null;

        } catch (Exception e) {
            System.err.println("Gemini API call failed (model=" + model + "): " + e.getMessage());
            return null;
        }
    }
}