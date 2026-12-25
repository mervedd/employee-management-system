package com.reopiya.employeemanagement.controller;

import com.reopiya.employeemanagement.config.JwtUtil;
import com.reopiya.employeemanagement.dto.AuthResponseDTO;
import com.reopiya.employeemanagement.dto.LoginRequestDTO;
import com.reopiya.employeemanagement.dto.RegisterRequestDTO;
import com.reopiya.employeemanagement.entity.User;
import com.reopiya.employeemanagement.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Kimlik Doğrulama & Kayıt API", description = "Kullanıcı kayıt ve giriş işlemleri")
public class AuthController {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    public AuthController(UserService userService, JwtUtil jwtUtil) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    @Operation(summary = "Yeni Kullanıcı Kaydı", description = "BCrypt şifrelemesi ve benzersiz e-posta kontrolü ile yeni kullanıcı oluşturur.")
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequestDTO dto) {
        try {
            userService.registerUser(dto);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of("message", "Kullanıcı kaydı başarıyla oluşturuldu."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @Operation(summary = "Kullanıcı Girişi (Login)", description = "Veritabanındaki e-posta ve BCrypt şifresini doğrulayarak giriş yapar ve JWT token üretir.")
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@Valid @RequestBody LoginRequestDTO dto) {
        try {
            User user = userService.loginUser(dto.getEmail(), dto.getPassword());
            
            // 1. JWT Token Oluşturulur (User ID, Email ve Role bilgilerini içerir)
            String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name());

            // 2. Token ve Kullanıcı Bilgileri AuthResponseDTO ile Döner (5 Parametre)
            AuthResponseDTO response = new AuthResponseDTO(
                    token,
                    user.getEmail(),
                    user.getFirstName(),
                    user.getLastName(),
                    user.getRole().name()
            );

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", e.getMessage()));
        }
    }
}