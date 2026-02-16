package com.medscan.backend.controller;

import com.medscan.backend.model.User;
import com.medscan.backend.payload.request.LoginRequest;
import com.medscan.backend.payload.request.SignupRequest;
import com.medscan.backend.payload.response.JwtResponse;
import com.medscan.backend.payload.response.MessageResponse;
import com.medscan.backend.repository.mongo.UserRepository;
import com.medscan.backend.service.SequenceGeneratorService;
import com.medscan.backend.security.UserDetailsImpl;
import com.medscan.backend.security.jwt.JwtUtils;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Locale;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    SequenceGeneratorService sequenceGeneratorService;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {

        String identifier = loginRequest.getUsername() == null ? "" : loginRequest.getUsername().trim();
        // Trim to avoid common copy/paste whitespace issues.
        String password = loginRequest.getPassword() == null ? "" : loginRequest.getPassword().trim();

        // Helpful diagnostics (dev-oriented): distinguish "user not found" vs "wrong password".
        // Note: This leaks a bit of info; keep in mind if hardening for production.
        String lowered = identifier.toLowerCase(Locale.ROOT);
        boolean userExists = userRepository.findByUsernameOrEmailOrPhoneNumber(identifier, identifier, identifier).isPresent()
            || (!lowered.equals(identifier)
                && userRepository.findByUsernameOrEmailOrPhoneNumber(lowered, lowered, identifier).isPresent());

        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(identifier, password));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            String jwt = jwtUtils.generateJwtToken(userDetails);

            List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

            return ResponseEntity.ok(new JwtResponse(jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                userDetails.getFullName(),
                userDetails.getPhoneNumber(),
                roles));
        } catch (AuthenticationException ex) {
            if (!userExists) {
            return ResponseEntity.status(401).body(new MessageResponse("Error: User not found. Use username/email/phone."));
            }
            return ResponseEntity.status(401).body(new MessageResponse("Error: Incorrect password."));
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Error: Username is already taken!"));
        }

        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Error: Email is already in use!"));
        }

        if (userRepository.existsByPhoneNumber(signUpRequest.getPhoneNumber())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Error: Phone number is already registered!"));
        }

        // Create new user's account
        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        user.setFullName(signUpRequest.getFullName());
        user.setPhoneNumber(signUpRequest.getPhoneNumber());
        user.ensureCreatedAt();

        if (user.getId() == null) {
            user.setId(sequenceGeneratorService.generateSequence("users_sequence"));
        }

        // Default role based on request or default to PATIENT
        String strRole = signUpRequest.getRole();
        if (strRole == null) {
            user.setRole(User.Role.PATIENT);
        } else {
            try {
                user.setRole(User.Role.valueOf(strRole.toUpperCase()));
            } catch (IllegalArgumentException e) {
                user.setRole(User.Role.PATIENT);
            }
        }

        userRepository.save(user);

        return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken() {
        // If this endpoint is reached, the JWT token in the request is valid
        // (AuthTokenFilter already validated it).
        return ResponseEntity.ok(Map.of("valid", true));
    }
}
