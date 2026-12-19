package com.time.interviewslotfrontend;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Serves /config.js so the backend URL comes from an environment variable (BACKEND_URL)
 * at runtime. The same build can therefore point at localhost or at the deployed backend.
 */
@RestController
public class ConfigController {

    private final String backendUrl;

    public ConfigController(@Value("${app.backend-url}") String backendUrl) {
        this.backendUrl = backendUrl;
    }

    @GetMapping(value = "/config.js", produces = "application/javascript;charset=UTF-8")
    public ResponseEntity<String> config() {
        String safe = backendUrl.replace("\\", "\\\\").replace("\"", "\\\"").replace("<", "\\u003c");
        String js = "window.APP_CONFIG = { API_BASE_URL: \"" + safe + "\" };\n";
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .contentType(MediaType.parseMediaType("application/javascript;charset=UTF-8"))
                .body(js);
    }
}
