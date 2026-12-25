package com.reopiya.employeemanagement.repository;

import com.reopiya.employeemanagement.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // E-posta adresinin veritabanında daha önce kayıtlı olup olmadığını kontrol eder
    boolean existsByEmail(String email);

    // E-posta adresine göre kullanıcı bulma
    Optional<User> findByEmail(String email);
}