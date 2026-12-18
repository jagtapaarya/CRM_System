
package com.crm.crm_backend.Repository;

import com.crm.crm_backend.Entity.FollowUp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FollowUpRepository extends JpaRepository<FollowUp, Long> {

    List<FollowUp> findBySalespersonIdOrderByFollowUpDateAsc(Long salespersonId);
}
