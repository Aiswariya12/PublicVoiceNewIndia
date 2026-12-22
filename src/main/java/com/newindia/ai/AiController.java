package com.newindia.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiAssistanceService aiService;

    public record AnalyzeRequest(String title, String description, Long locationId) {}

    @PostMapping("/analyze")
    public AiAssistanceService.AiAnalysisResult analyze(@RequestBody AnalyzeRequest request) {
        return aiService.analyzeDraft(request.title(), request.description(), request.locationId());
    }
}
