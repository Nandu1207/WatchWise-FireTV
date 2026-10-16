package com.watchwise.backend;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    @GetMapping("/health")
    public Map<String, String> health() {
        Map<String, String> response = new LinkedHashMap<>();
        response.put("application", "WatchWise AI");
        response.put("status", "UP");
        response.put("message", "Recommendation API is ready");
        return response;
    }

    @PostMapping
    public Map<String, Object> recommend(
            @RequestBody Map<String, Object> request) {
                System.out.println("WATCHWISE API REQUEST RECEIVED: " + request);

        String vibe = String.valueOf(
                request.getOrDefault("vibe", "FUNNY"))
                .toUpperCase();

        int runtime;
        try {
            runtime = Integer.parseInt(
                    String.valueOf(
                            request.getOrDefault("runtime", 40)));
        } catch (NumberFormatException exception) {
            runtime = 40;
        }

        String title;
        String reason;
        int matchScore;

        switch (vibe) {
            case "ACTION":
                title = runtime <= 25
                        ? "The Action Pack"
                        : "The Adam Project";
                reason = "An action-focused pick for your selected vibe.";
                matchScore = 90;
                break;

            case "RELAX":
                title = runtime <= 25
                        ? "Shaun the Sheep"
                        : "Paddington 2";
                reason = "A lighthearted choice for a relaxing watch.";
                matchScore = 92;
                break;

            case "FUNNY":
            default:
                title = runtime <= 25
                        ? "Shaun the Sheep"
                        : "The Mitchells vs. the Machines";
                reason = "A funny, energetic pick for your selected vibe.";
                matchScore = 91;
                break;
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("title", title);
        response.put("matchScore", matchScore);
        response.put("vibe", vibe);
        response.put("requestedRuntimeMinutes", runtime);
        response.put("reason", reason);
        response.put("source", "WatchWise recommendation engine");

        return response;
    }

    @PostMapping("/group")
    public Map<String, Object> recommendForGroup(
            @RequestBody Map<String, Object> request) {

        System.out.println("WATCHWISE GROUP REQUEST RECEIVED: " + request);

        String personOne = String.valueOf(
                request.getOrDefault("personOneVibe", "FUNNY"))
                .toUpperCase();

        String personTwo = String.valueOf(
                request.getOrDefault("personTwoVibe", "ACTION"))
                .toUpperCase();

        String personThree = String.valueOf(
                request.getOrDefault("personThreeVibe", "RELAX"))
                .toUpperCase();

        Map<String, Integer> scores = new LinkedHashMap<>();

        for (String vibe : new String[]{personOne, personTwo, personThree}) {
            scores.put(vibe, scores.getOrDefault(vibe, 0) + 1);
        }

        String selectedVibe = personOne;

        for (String vibe : new String[]{personTwo, personThree}) {
            if (scores.get(vibe) > scores.get(selectedVibe)) {
                selectedVibe = vibe;
            }
        }

        Map<String, Object> response = new LinkedHashMap<>();
       String title;

        switch (selectedVibe) {
            case "FUNNY":
                title = "THE MITCHELLS VS. THE MACHINES";
                break;
            case "ACTION":
                title = "SPIDER-MAN: INTO THE SPIDER-VERSE";
                break;
            case "RELAX":
                title = "PADDINGTON";
                break;
            default:
                title = "ENCANTO";
                break;
        }

        response.put("title", title);
        response.put("vibe", selectedVibe);
        response.put("personOneVibe", personOne);
        response.put("personTwoVibe", personTwo);
        response.put("personThreeVibe", personThree);
        response.put("reason", "Recommendation based on all three viewers' selected vibes.");
        response.put("source", "WatchWise Group recommendation engine");

        return response;
    }

}