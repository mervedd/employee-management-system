package com.reopiya.employeemanagement.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "Kullanıcı Giriş (Login) İsteği DTO")
public class LoginRequestDTO {

    @Schema(description = "Kullanıcı E-Posta Adresi", example = "merve@sirket.com")
    @NotBlank(message = "E-posta alanı boş bırakılamaz.")
    @Email(message = "Geçersiz e-posta formatı.")
    private String email;

    @Schema(description = "Kullanıcı Şifresi", example = "123456")
    @NotBlank(message = "Şifre alanı boş bırakılamaz.")
    private String password;
}