package com.fleettrack.catalog.repository;

import com.fleettrack.catalog.model.ServicePackage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ServicePackageRepository
        extends JpaRepository<ServicePackage, Long>, JpaSpecificationExecutor<ServicePackage> {
}
