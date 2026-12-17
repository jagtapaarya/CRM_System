
package com.crm.crm_backend.Repository;

import com.crm.crm_backend.Entity.Deal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DealRepository extends JpaRepository<Deal, Long> {

    List<Deal> findBySalespersonId(Long salespersonId);

    List<Deal> findByStatusIgnoreCase(String status);
}
