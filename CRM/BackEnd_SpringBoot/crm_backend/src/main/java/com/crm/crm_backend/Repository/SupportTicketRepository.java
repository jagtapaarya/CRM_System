
package com.crm.crm_backend.Repository;

import com.crm.crm_backend.Entity.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SupportTicketRepository
        extends JpaRepository<SupportTicket, Long> {
}
