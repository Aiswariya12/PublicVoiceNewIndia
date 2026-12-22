package com.newindia.live;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@Slf4j
public class LiveEventService {

    public record LiveEvent(
        String id,
        String type,
        String message,
        Long issueId,
        String issueCode,
        Long locationId,
        String status,
        String actorName,
        String timestamp
    ) {}

    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();
    private final Deque<LiveEvent> recentEvents = new ArrayDeque<>();
    private static final int MAX_RECENT = 30;

    public SseEmitter subscribe() {
        SseEmitter emitter = new SseEmitter(0L); // no timeout
        emitters.add(emitter);

        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));
        emitter.onError(e -> emitters.remove(emitter));

        try {
            emitter.send(SseEmitter.event()
                .name("connected")
                .data(Map.of(
                    "status", "connected",
                    "timestamp", LocalDateTime.now().toString(),
                    "activeSubscribers", emitters.size()
                )));
        } catch (IOException e) {
            emitters.remove(emitter);
        }
        return emitter;
    }

    public void broadcast(String type, String message, Long issueId, String issueCode, Long locationId, String status, String actorName) {
        LiveEvent event = new LiveEvent(
            UUID.randomUUID().toString(),
            type,
            message,
            issueId,
            issueCode,
            locationId,
            status,
            actorName,
            LocalDateTime.now().toString()
        );

        synchronized (recentEvents) {
            recentEvents.addFirst(event);
            while (recentEvents.size() > MAX_RECENT) {
                recentEvents.removeLast();
            }
        }

        List<SseEmitter> dead = new ArrayList<>();
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name("issue-event").data(event));
            } catch (Exception e) {
                dead.add(emitter);
            }
        }
        emitters.removeAll(dead);
    }

    public List<LiveEvent> getRecentEvents() {
        synchronized (recentEvents) {
            return new ArrayList<>(recentEvents);
        }
    }

    public int getActiveSubscriberCount() {
        return emitters.size();
    }
}
