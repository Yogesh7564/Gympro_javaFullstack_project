package com.gym.repository;

import com.gym.entity.UserRegistration;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRegistrationRepository extends JpaRepository<UserRegistration, Long> {

    boolean existsByUsername(String username);
    boolean existsByEmail(String email);

    Optional<UserRegistration> findByEmail(String email);

    Page<UserRegistration> findByStatus(UserRegistration.RegistrationStatus status, Pageable pageable);

    List<UserRegistration> findByStatus(UserRegistration.RegistrationStatus status);

    long countByStatus(UserRegistration.RegistrationStatus status);
}
