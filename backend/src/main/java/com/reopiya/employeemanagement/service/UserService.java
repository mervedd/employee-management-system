package com.reopiya.employeemanagement.service;

import com.reopiya.employeemanagement.dto.RegisterRequestDTO;
import com.reopiya.employeemanagement.entity.User;
import com.reopiya.employeemanagement.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // KULLANICI KAYIT MANTIĞI
    public User registerUser(RegisterRequestDTO dto) {
        // E-posta mükerrerlik kontrolü
        if (userRepository.existsByEmail(dto.getEmail().trim())) {
            throw new IllegalArgumentException("Bu e-posta adresi zaten kullanılmaktadır.");
        }

        // BCrypt ile Şifreleme
        String encodedPassword = passwordEncoder.encode(dto.getPassword());

        User user = User.builder()
                .firstName(dto.getFirstName().trim())
                .lastName(dto.getLastName().trim())
                .email(dto.getEmail().trim())
                .password(encodedPassword)
                .build();

        return userRepository.save(user);
    }

    // KULLANICI GİRİŞ (LOGIN) VE AYRI DETAYLI HATA MESAJLARI
    public User loginUser(String email, String rawPassword) {
        // 1. E-posta veritabanında var mı kontrolü
        User user = userRepository.findByEmail(email.trim())
                .orElseThrow(() -> new IllegalArgumentException("Bu e-posta adresi sistemde kayıtlı değil."));

        // 2. Şifre eşleşiyor mu kontrolü
        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new IllegalArgumentException("Girdiğiniz şifre hatalı.");
        }

        return user;
    }
}