package com.reopiya.employeemanagement.controller;

import com.reopiya.employeemanagement.dto.EmployeeRequestDTO;
import com.reopiya.employeemanagement.entity.Employee;
import com.reopiya.employeemanagement.service.EmployeeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/v1/employees")
@Tag(name = "Personel Yönetimi API", description = "Personel kayıt, arama, filtreleme, sayfalama ve sıralama endpoint'leri")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @Operation(summary = "Tüm Personelleri Listele", description = "Veritabanındaki tüm çalışanların listesini döndürür.")
    @GetMapping
    public List<Employee> getAllEmployees() {
        return employeeService.getAllEmployees();
    }

    @Operation(summary = "Personelleri Arama", description = "Anahtar kelimeye (isim, soyisim veya e-posta) göre arama yapar.")
    @GetMapping("/search")
    public ResponseEntity<List<Employee>> searchEmployees(
            @Parameter(description = "Aranacak anahtar kelime", example = "Merve") 
            @RequestParam("keyword") String keyword) {
        List<Employee> employees = employeeService.searchEmployees(keyword);
        return ResponseEntity.ok(employees);
    }

    @Operation(summary = "Departman ve Duruma Göre Filtrele", description = "Departman veya çalışma durumuna göre filtreleme sağlar.")
    @GetMapping("/filter")
    public ResponseEntity<List<Employee>> filterEmployees(
            @Parameter(description = "Filtrelenecek departman adı", example = "Yazılım Geliştirme")
            @RequestParam(value = "department", required = false) String department,
            
            @Parameter(description = "Filtrelenecek durum (Aktif/Pasif)", example = "Aktif")
            @RequestParam(value = "status", required = false) String status) {
        
        List<Employee> employees = employeeService.filterEmployees(department, status);
        return ResponseEntity.ok(employees);
    }

    @Operation(summary = "Yeni Personel Ekle", description = "Validasyon kontrollerinden geçerek sisteme yeni bir personel kaydeder.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Personel başarıyla eklendi"),
        @ApiResponse(responseCode = "400", description = "Geçersiz DTO verisi veya validasyon hatası")
    })
    @PostMapping
    public ResponseEntity<Employee> createEmployee(@Valid @RequestBody EmployeeRequestDTO dto) {
        Employee savedEmployee = employeeService.createEmployeeFromDTO(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedEmployee);
    }
    
    @Operation(summary = "Personel Bilgilerini Güncelle", description = "Mevcut personelin bilgilerini günceller.")
    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(
            @Parameter(description = "Güncellenecek personelin ID'si", example = "1")
            @PathVariable Long id, 
            @Valid @RequestBody EmployeeRequestDTO dto) {
        Employee updatedEmployee = employeeService.updateEmployeeFromDTO(id, dto);
        return ResponseEntity.ok(updatedEmployee);
    }

    @Operation(summary = "Personel Sil", description = "ID'si belirtilen personeli veritabanından siler.")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Boolean>> deleteEmployee(
            @Parameter(description = "Silinecek personelin ID'si", example = "1")
            @PathVariable Long id) {
        employeeService.deleteEmployee(id);
        Map<String, Boolean> response = new HashMap<>();
        response.put("deleted", Boolean.TRUE);
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "ID ile Personel Detayı Getir", description = "ID değerine göre tek bir personelin verisini döndürür.")
    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(
            @Parameter(description = "Getirilecek personelin ID'si", example = "1")
            @PathVariable Long id) {
        Employee employee = employeeService.getEmployeeById(id);
        return ResponseEntity.ok(employee);
    }

    @Operation(summary = "Sayfalamalı (Pagination) Personel Listesi", description = "Belirtilen sayfa numarası ve sayfa boyutuna göre kayıtları getirir.")
    @GetMapping("/page")
    public ResponseEntity<Page<Employee>> getEmployeesWithPagination(
            @Parameter(description = "Sayfa numarası (0'dan başlar)", example = "0")
            @RequestParam(defaultValue = "0") int page,
            
            @Parameter(description = "Sayfada gösterilecek kayıt sayısı", example = "10")
            @RequestParam(defaultValue = "10") int size) {
        
        Page<Employee> employeePage = employeeService.getEmployeesWithPagination(page, size);
        return ResponseEntity.ok(employeePage);
    }

    @Operation(summary = "Departman ve Pozisyon Listesini Getir", description = "Arayüzdeki bağımlı dropdown bileşenleri için tanımlı departman ve pozisyon ağacını döner.")
    @GetMapping("/departments")
    public ResponseEntity<?> getDepartmentsWithPositions() {
        List<Map<String, Object>> departments = List.of(
            Map.of(
                "id", 1,
                "name", "Yazılım Geliştirme",
                "positions", List.of("Java Developer", "Full Stack Developer", "Frontend Developer", "React Developer")
            ),
            Map.of(
                "id", 2,
                "name", "İnsan Kaynakları",
                "positions", List.of("HR Specialist", "İşe Alım Uzmanı", "IK Müdürü")
            ),
            Map.of(
                "id", 3,
                "name", "Bilgi Teknolojileri",
                "positions", List.of("Sistem Yöneticisi", "Ağ Uzmanı", "Siber Güvenlik Analisti")
            )
        );
        return ResponseEntity.ok(departments);
    }

    @Operation(summary = "Personelleri Sırala", description = "Belirtilen alana ve sıralama yönüne (ASC/DESC) göre personelleri sıralı getirir.")
    @GetMapping("/sort")
    public ResponseEntity<List<Employee>> getAllEmployeesSorted(
            @Parameter(description = "Sıralama yapılacak alan (firstName, lastName, department, position, hireDate, status)", example = "firstName")
            @RequestParam(defaultValue = "id") String sortBy,
            
            @Parameter(description = "Sıralama yönü (ASC veya DESC)", example = "ASC")
            @RequestParam(defaultValue = "ASC") String sortDirection) {

        List<Employee> employees = employeeService.getAllEmployeesSorted(sortBy, sortDirection);
        return ResponseEntity.ok(employees);
    }
}