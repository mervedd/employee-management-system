package com.reopiya.employeemanagement.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public class EmployeeRequestDTO {

    @NotBlank(message = "Ad alanı boş bırakılamaz.")
    @Size(min = 2, max = 50, message = "Ad 2 ile 50 karakter arasında olmalıdır.")
    private String firstName;

    @NotBlank(message = "Soyad alanı boş bırakılamaz.")
    @Size(min = 2, max = 50, message = "Soyad 2 ile 50 karakter arasında olmalıdır.")
    private String lastName;

    @NotBlank(message = "E-posta alanı boş bırakılamaz.")
    @Email(message = "Lütfen geçerli bir e-posta adresi giriniz (ör: ornek@email.com).")
    private String email;

    @NotBlank(message = "Departman alanı boş bırakılamaz.")
    private String department;

    @NotBlank(message = "Pozisyon alanı boş bırakılamaz.")
    private String position;

    private LocalDate hireDate;
    private String salaryType;

    @NotNull(message = "Maaş alanı boş bırakılamaz.")
    @Positive(message = "Maaş miktarı pozitif bir değer olmalıdır.")
    private Double salary;

    @Pattern(regexp = "^TR[0-9]{24}$", message = "Geçersiz IBAN formatı! 'TR' ile başlamalı ve toplam 26 karakter olmalıdır.")
    private String iban;

    @NotBlank(message = "Durum alanı boş bırakılamaz.")
    private String status;

    public EmployeeRequestDTO() {}

    // Getter ve Setter Metotları
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getPosition() { return position; }
    public void setPosition(String position) { this.position = position; }

    public LocalDate getHireDate() { return hireDate; }
    public void setHireDate(LocalDate hireDate) { this.hireDate = hireDate; }

    public String getSalaryType() { return salaryType; }
    public void setSalaryType(String salaryType) { this.salaryType = salaryType; }

    public Double getSalary() { return salary; }
    public void setSalary(Double salary) { this.salary = salary; }

    public String getIban() { return iban; }
    public void setIban(String iban) { this.iban = iban; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}