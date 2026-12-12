package com.example.demo.service;

import com.example.demo.dto.AuthDtos;
import com.example.demo.entity.AppUser;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.AppUserRepository;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AuthService {

    private final AppUserRepository userRepository;

    public AuthService(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Value("${tejas.jwt.secret:tbz_vignana_nagar_super_secret_key_2026}")
    private String jwtSecret;

    @Transactional
    public Map<String, Object> registerCustomer(AuthDtos.RegisterRequest req) {
        if (userRepository.existsByUsernameIgnoreCase(req.getUsername().trim())) {
            throw new BadRequestException("Username already taken: " + req.getUsername());
        }

        List<String> addresses = new ArrayList<>();
        if (req.getInitialAddress() != null && !req.getInitialAddress().isBlank()) {
            addresses.add(req.getInitialAddress().trim());
        }

        AppUser user = AppUser.builder()
                .username(req.getUsername().trim().toLowerCase())
                .passwordHash(hashPassword(req.getPassword()))
                .fullName(req.getFullName().trim())
                .phone(req.getPhone().trim())
                .email(req.getEmail())
                .role("CUSTOMER")
                .active(true)
                .savedAddresses(addresses)
                .createdAt(LocalDateTime.now())
                .build();

        AppUser saved = userRepository.save(user);
        return buildAuthResponse(saved);
    }

    public Map<String, Object> login(AuthDtos.LoginRequest req) {
        AppUser user = userRepository.findByUsernameIgnoreCase(req.getUsername().trim())
                .orElseThrow(() -> new BadRequestException("Invalid username or password"));

        if (!user.isActive()) {
            throw new BadRequestException("Account is deactivated");
        }
        if (!user.getPasswordHash().equals(hashPassword(req.getPassword()))) {
            throw new BadRequestException("Invalid username or password");
        }

        return buildAuthResponse(user);
    }

    public AppUser getCurrentUser(String authHeader) {
        Claims claims = parseToken(authHeader);
        return userRepository.findById(claims.userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional
    public AppUser addCustomerAddress(String authHeader, String address) {
        AppUser user = getCurrentUser(authHeader);
        if (!user.getSavedAddresses().contains(address.trim())) {
            user.getSavedAddresses().add(address.trim());
        }
        return userRepository.save(user);
    }

    public List<AppUser> listDeliveryBoys(String authHeader) {
        requireRole(authHeader, "ADMIN", "OWNER");
        return userRepository.findByRoleIgnoreCaseAndActiveTrue("DELIVERY");
    }

    public Claims requireRole(String authHeader, String... allowedRoles) {
        Claims claims = parseToken(authHeader);
        boolean match = Arrays.stream(allowedRoles).anyMatch(r -> r.equalsIgnoreCase(claims.role));
        if (!match) {
            throw new BadRequestException("Access denied for role: " + claims.role);
        }
        return claims;
    }

    public Claims parseOptionalToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        try {
            return parseToken(authHeader);
        } catch (Exception e) {
            return null;
        }
    }

    public Claims parseToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new BadRequestException("Missing or invalid Authorization Bearer token");
        }
        String token = authHeader.substring(7).trim();
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            throw new BadRequestException("Invalid JWT format");
        }
        String signingInput = parts[0] + "." + parts[1];
        String expectedSig = hmacSha256Base64Url(signingInput, jwtSecret);
        if (!expectedSig.equals(parts[2])) {
            throw new BadRequestException("Invalid JWT signature");
        }
        String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        JSONObject obj = new JSONObject(payloadJson);
        long exp = obj.getLong("exp");
        if (Instant.now().getEpochSecond() > exp) {
            throw new BadRequestException("Session token expired. Please login again.");
        }
        return new Claims(obj.getLong("sub"), obj.getString("username"), obj.getString("role"), obj.optString("fullName", ""));
    }

    public String hashPassword(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest((raw + "::TBZ_SALT_2026").getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new RuntimeException("Password hashing failed", e);
        }
    }

    private Map<String, Object> buildAuthResponse(AppUser user) {
        String header = Base64.getUrlEncoder().withoutPadding()
                .encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));

        long exp = Instant.now().getEpochSecond() + (7L * 24 * 3600);
        JSONObject payloadObj = new JSONObject();
        payloadObj.put("sub", user.getId());
        payloadObj.put("username", user.getUsername());
        payloadObj.put("role", user.getRole());
        payloadObj.put("fullName", user.getFullName());
        payloadObj.put("exp", exp);

        String payload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payloadObj.toString().getBytes(StandardCharsets.UTF_8));
        String signature = hmacSha256Base64Url(header + "." + payload, jwtSecret);
        String token = header + "." + payload + "." + signature;

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("token", token);
        res.put("user", user);
        return res;
    }

    private String hmacSha256Base64Url(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (Exception e) {
            throw new RuntimeException("JWT signing failed", e);
        }
    }

    public record Claims(Long userId, String username, String role, String fullName) {}
}
