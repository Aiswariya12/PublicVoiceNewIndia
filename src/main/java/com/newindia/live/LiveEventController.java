package com.newindia.live;

import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/live")
@RequiredArgsConstructor
public class LiveEventController {

    private final LiveEventService liveEventService;

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream() {
        return liveEventService.subscribe();
    }

    @GetMapping("/recent")
    public Map<String, Object> recent() {
        List<LiveEventService.LiveEvent> events = liveEventService.getRecentEvents();
        return Map.of(
            "activeSubscribers", liveEventService.getActiveSubscriberCount(),
            "events", events
        );
    }
}
