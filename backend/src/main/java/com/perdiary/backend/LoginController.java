
package com.perdiary.backend;

import java.util.Map;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {
    "http://localhost:5173"
})
public class LoginController {

    private static final String DEMO_EMAIL =
            "admin@gmail.com";

    private static final String DEMO_PASSWORD =
            "admin123";

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(
            @RequestBody LoginRequest request) {

        if (request.email() == null ||
            request.password() == null) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                        "message",
                        "Email and password are required"
                    ));
        }

        if (DEMO_EMAIL.equalsIgnoreCase(request.email())
                && DEMO_PASSWORD.equals(request.password())) {

            return ResponseEntity.ok(
                Map.of("message", "Login successful")
            );
        }

        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of(
                    "message",
                    "Invalid email or password"
                ));
    }

    public record LoginRequest(
        String email,
        String password
    ) {}
}
