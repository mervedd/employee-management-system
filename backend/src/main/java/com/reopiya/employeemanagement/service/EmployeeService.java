package com.reopiya.employeemanagement.service;

import com.reopiya.employeemanagement.dto.EmployeeRequestDTO;
import com.reopiya.employeemanagement.entity.Employee;
import com.reopiya.employeemanagement.exception.ResourceNotFoundException;
import com.reopiya.employeemanagement.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    // Constructor ile Repository enjekte ediyoruz
    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    // Tüm personelleri veritabanından çeker
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // DTO kullanarak yeni personel kaydetme 
    public Employee createEmployeeFromDTO(EmployeeRequestDTO dto) {
        Employee employee = new Employee(
            dto.getFirstName(),
            dto.getLastName(),
            dto.getEmail(),
            dto.getDepartment(),
            dto.getPosition(),
            dto.getHireDate(),
            dto.getSalaryType(),
            dto.getSalary(),
            dto.getIban(),
            dto.getStatus()
        );
        return employeeRepository.save(employee);
    }

    // DTO kullanarak personel güncelleme 
    public Employee updateEmployeeFromDTO(Long id, EmployeeRequestDTO dto) {
        Employee employee = getEmployeeById(id); // Bulamazsa 404 ResourceNotFoundException fırlatır

        employee.setFirstName(dto.getFirstName());
        employee.setLastName(dto.getLastName());
        employee.setEmail(dto.getEmail());
        employee.setDepartment(dto.getDepartment());
        employee.setPosition(dto.getPosition());
        employee.setHireDate(dto.getHireDate());
        employee.setSalaryType(dto.getSalaryType());
        employee.setSalary(dto.getSalary());
        employee.setIban(dto.getIban());
        employee.setStatus(dto.getStatus());

        return employeeRepository.save(employee);
    }

    // PERSONEL SİLME İŞLEMİ (404 Desteği)
    public void deleteEmployee(Long id) {
        Employee employee = getEmployeeById(id); // Bulamazsa 404 ResourceNotFoundException fırlatır
        employeeRepository.delete(employee);
    }

    // TEK BİR PERSONEL DETAYI GETİRME (404 Desteği)
    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Personel bulunamadı! ID: " + id));
    }

    // PERSONEL ARAMA METODU
    public List<Employee> searchEmployees(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return employeeRepository.findAll();
        }
        
        String turkishLowercaseKeyword = keyword.toLowerCase(java.util.Locale.forLanguageTag("tr-TR"));
        return employeeRepository.searchByKeyword(turkishLowercaseKeyword);
    }

    // PERSONEL FİLTRELEME METODU
    public List<Employee> filterEmployees(String department, String status) {
        if ((department == null || department.trim().isEmpty()) && 
            (status == null || status.trim().isEmpty())) {
            return employeeRepository.findAll();
        }
        
        return employeeRepository.filterEmployees(
            department != null ? department.trim() : null, 
            status != null ? status.trim() : null
        );
    }

    // PERSONEL SAYFALAMA METODU 
    public org.springframework.data.domain.Page<Employee> getEmployeesWithPagination(int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        return employeeRepository.findAll(pageable);
    }
    public List<Employee> getAllEmployeesSorted(String sortBy, String sortDirection) {
        org.springframework.data.domain.Sort.Direction direction = 
            sortDirection.equalsIgnoreCase("DESC") ? 
            org.springframework.data.domain.Sort.Direction.DESC : 
            org.springframework.data.domain.Sort.Direction.ASC;

        String sortProperty = switch (sortBy) {
            case "firstName" -> "firstName";
            case "lastName" -> "lastName";
            case "department" -> "department";
            case "position" -> "position";
            case "hireDate" -> "hireDate";
            case "status" -> "status";
            default -> "id";
        };

        return employeeRepository.findAll(org.springframework.data.domain.Sort.by(direction, sortProperty));
    }
}