
package com.crm.crm_backend.Repository;

import com.crm.crm_backend.Entity.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadRepository extends JpaRepository<Lead, Long> {

    List<Lead> findBySalespersonId(Long salespersonId);

    List<Lead> findByEmailOrderByIdDesc(String email);
}
