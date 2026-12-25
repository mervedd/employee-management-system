package com.reopiya.employeemanagement.repository; 

import com.reopiya.employeemanagement.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    //  TÜRKÇE GÜVENLİ ILIKE SORGUSU
    // ILIKE sayesinde veritabanı seviyesinde doğrudan büyük/küçük harf duyarsız arama yaptırıyoruz
    @Query("SELECT e FROM Employee e WHERE e.firstName ILIKE CONCAT('%', :keyword, '%') " +
           "OR e.lastName ILIKE CONCAT('%', :keyword, '%')")
    List<Employee> searchByKeyword(@Param("keyword") String keyword);
    //  DEPARTMAN VE DURUM BAZLI ESNEK FİLTRELEME SORGUSU
    // Parametreler null ise veya boşsa o filtreyi pas geçer, dolu olanları uygular.
    @Query("SELECT e FROM Employee e WHERE " +
           "(:department IS NULL OR :department = '' OR LOWER(e.department) = LOWER(:department)) AND " +
           "(:status IS NULL OR :status = '' OR LOWER(e.status) = LOWER(:status))")
    List<Employee> filterEmployees(@Param("department") String department, @Param("status") String status);
}