package com.leetcode.mentor.controller;

import org.springframework.beans.factory.annotation .Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import java.util.Map;
import java.util.List;

@RestController
public class MentorController {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    // 1. Hint endpoint
    @PostMapping("/get-hint")
    @CrossOrigin
    public Map<String, String> getHint(@RequestBody Map<String, String> request) {
        String prompt = String.format(
                "Give three concise hint for the LeetCode problem '%s'. Do not give code.",
                request.get("problem")
        );
        return Map.of("hint", callGemini(prompt));
    }

    // 2. Solution endpoint
    @PostMapping("/get-solution")
    @CrossOrigin
    public Map<String, String> getSolution(@RequestBody Map<String, String> request) {
        String prompt = String.format(
                "Provide an optimal solution in Java for the LeetCode problem '%s'. " +
                        "First, give a brief, one-paragraph explanation of the approach. " +
                        "Then, on a new line, write the special marker [CODE_START]. " +
                        "After the marker, provide only the raw, complete Java code. " +
                        "Finally, on a new line after the code, write the special marker [CODE_END]. Do not use markdown backticks.",
                request.get("problem")
        );
        return Map.of("solution", callGemini(prompt));
    }

    // 3. Time Complexity endpoint
    @PostMapping("/get-complexity")
    @CrossOrigin
    public Map<String, String> getComplexity(@RequestBody Map<String, String> request) {
        String prompt = String.format(
                "What is the time and space complexity of an optimal solution for the LeetCode problem named '%s'? Explain in short.",
                request.get("problem")
        );
        return Map.of("complexity", callGemini(prompt));
    }

    // Common function jo Gemini ko call karega
    private String callGemini(String prompt) {
        // Aapka model naam jo ab chal raha hai
        String geminiApiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + geminiApiKey;
        Map<String, Object> requestBody = Map.of("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            Map<String, Object> response = restTemplate.postForObject(geminiApiUrl, entity, Map.class);
            return parseResponse(response);
        } catch (Exception e) {
            System.err.println("Error calling Gemini API: " + e.getMessage());
            return "Sorry, there was an error communicating with the AI. Please check the server logs.";
        }
    }

    // Common function to parse response
    private String parseResponse(Map<String, Object> response) {
        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            return (String) parts.get(0).get("text");
        } catch (Exception e) {
            return "Could not parse the AI's response.";
        }
    }
}