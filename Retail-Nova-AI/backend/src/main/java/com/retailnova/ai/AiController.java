package com.retailnova.ai;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import java.util.Map;

@RestController @RequestMapping("/api/v1/ai")
public class AiController {
    private final RestClient aiRestClient;
    public AiController(RestClient aiRestClient){ this.aiRestClient = aiRestClient; }

    @GetMapping("/health")
    public Object health(){
        try { return aiRestClient.get().uri("/health").retrieve().body(Object.class); }
        catch (Exception e) { return Map.of("status","unavailable","detail", String.valueOf(e.getMessage())); }
    }

    @PostMapping("/forecast")
    public ResponseEntity<?> forecast(@RequestBody Map<String,Object> payload){
        try {
            Object body = aiRestClient.post().uri("/forecast").contentType(MediaType.APPLICATION_JSON).body(payload).retrieve().body(Object.class);
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(502).body(Map.of("message","AI forecast unavailable","detail", String.valueOf(e.getMessage())));
        }
    }

    @PostMapping("/recommendations")
    public ResponseEntity<?> recommend(@RequestBody Map<String,Object> payload){
        try {
            Object body = aiRestClient.post().uri("/recommend").contentType(MediaType.APPLICATION_JSON).body(payload).retrieve().body(Object.class);
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(502).body(Map.of("message","AI recommendations unavailable","detail", String.valueOf(e.getMessage())));
        }
    }

    @PostMapping("/pricing")
    public ResponseEntity<?> pricing(@RequestBody Map<String,Object> payload){
        try {
            Object body = aiRestClient.post().uri("/pricing").contentType(MediaType.APPLICATION_JSON).body(payload).retrieve().body(Object.class);
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(502).body(Map.of("message","AI pricing unavailable","detail", String.valueOf(e.getMessage())));
        }
    }
}
