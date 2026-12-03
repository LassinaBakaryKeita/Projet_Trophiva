package ma.ensaf.trophiva.auth;

import lombok.RequiredArgsConstructor;
import ma.ensaf.trophiva.auth.dto.AuthResponse;
import ma.ensaf.trophiva.auth.dto.LoginRequest;
import ma.ensaf.trophiva.auth.dto.RegisterRequest;
import ma.ensaf.trophiva.common.exception.BusinessException;
import ma.ensaf.trophiva.security.JwtService;
import ma.ensaf.trophiva.user.User;
import ma.ensaf.trophiva.user.UserRepository;
import ma.ensaf.trophiva.user.dto.UserResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BusinessException("Un compte existe déjà avec cet email");
        }

        String organizationName = request.getRestaurantName() != null && !request.getRestaurantName().isBlank()
                ? request.getRestaurantName()
                : request.getAssociationName();

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .restaurantName(organizationName)
                .associationName(request.getAssociationName())
                .phone(request.getPhone())
                .address(request.getAddress())
                .build();

        user = userRepository.save(user);
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
        return toAuthResponse(token, user);
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword()));
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BusinessException("Utilisateur introuvable"));
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
        return toAuthResponse(token, user);
    }

    public AuthResponse getMe(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BusinessException("Utilisateur introuvable"));
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
        return toAuthResponse(token, user);
    }

    private AuthResponse toAuthResponse(String token, User user) {
        return AuthResponse.builder()
                .token(token)
                .user(UserResponse.builder()
                        .id(user.getId())
                        .firstName(user.getFirstName())
                        .lastName(user.getLastName())
                        .email(user.getEmail())
                        .role(user.getRole())
                        .restaurantName(user.getRestaurantName())
                        .associationName(user.getAssociationName())
                        .phone(user.getPhone())
                        .address(user.getAddress())
                        .build())
                .build();
    }
}