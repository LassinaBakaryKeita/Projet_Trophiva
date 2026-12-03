package ma.ensaf.trophiva.auth;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ensaf.trophiva.auth.dto.AuthResponse;
import ma.ensaf.trophiva.auth.dto.LoginRequest;
import ma.ensaf.trophiva.auth.dto.RegisterRequest;
import ma.ensaf.trophiva.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(authService.getMe(user.getEmail()));
    }
}
