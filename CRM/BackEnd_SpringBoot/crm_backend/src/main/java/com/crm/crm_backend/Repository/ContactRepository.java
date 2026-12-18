package com.crm.crm_backend.Repository;

import com.crm.crm_backend.Entity.Contact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {

    List<Contact> findBySalespersonId(Long salespersonId);

    List<Contact> findByCategory(String category);

    List<Contact> findByActivityStatus(String activityStatus);

    boolean existsByEmail(String email);

    Optional<Contact> findByEmail(String email);
}