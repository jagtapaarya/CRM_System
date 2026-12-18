
package com.crm.crm_backend.Repository;

import com.crm.crm_backend.Entity.AppSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public
interface AppSettingRepository
        extends JpaRepository<AppSetting, String> {
}
