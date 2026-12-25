package com.reopiya.employeemanagement.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Kullanıcı Kayıt (Register) İsteği DTO")
public class RegisterRequestDTO {

    @Schema(description = "Kullanıcı Adı", example = "Merve")
    @NotBlank(message = "Ad alanı boş bırakılamaz.")
    @Size(min = 2, max = 50, message = "Ad 2 ile 50 karakter arasında olmalıdır.")
    private String firstName;

    @Schema(description = "Kullanıcı Soyadı", example = "Demirel")
    @NotBlank(message = "Soyad alanı boş bırakılamaz.")
    @Size(min = 2, max = 50, message = "Soyad 2 ile 50 karakter arasında olmalıdır.")
    private String lastName;

    @Schema(description = "Kullanıcı E-Posta Adresi", example = "merve@sirket.com")
    @NotBlank(message = "E-posta alanı boş bırakılamaz.")
    @Email(message = "Lütfen geçerli bir e-posta adresi giriniz.")
    private String email;

    @Schema(description = "Kullanıcı Şifresi", example = "123456")
    @NotBlank(message = "Şifre alanı boş bırakılamaz.")
    @Size(min = 6, message = "Şifre en az 6 karakter olmalıdır.")
    private String password;
}