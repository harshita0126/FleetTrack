package com.fleettrack.catalog.service;

import com.fleettrack.catalog.exception.ResourceNotFoundException;
import com.fleettrack.catalog.model.ServicePackage;
import com.fleettrack.catalog.model.VehicleType;
import com.fleettrack.catalog.repository.ServicePackageRepository;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ServicePackageService {

    private final ServicePackageRepository repository;

    public ServicePackageService(ServicePackageRepository repository) {
        this.repository = repository;
    }

    public List<ServicePackage> findAll(boolean includeInactive) {
        return search(null, null, includeInactive);
    }

    public ServicePackage findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service package not found with id " + id));
    }

    public List<ServicePackage> search(VehicleType vehicleType, String keyword, boolean includeInactive) {
        Specification<ServicePackage> spec = (root, query, cb) -> cb.conjunction();

        if (!includeInactive) {
            spec = spec.and((root, query, cb) -> cb.isTrue(root.get("active")));
        }
        if (vehicleType != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("vehicleType"), vehicleType));
        }
        if (keyword != null && !keyword.isBlank()) {
            String pattern = "%" + keyword.trim().toLowerCase() + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("description")), pattern)));
        }
        return repository.findAll(spec);
    }

    @Transactional
    public ServicePackage create(ServicePackage request) {
        request.setId(null); // never trust a client-supplied id on create
        return repository.save(request);
    }

    @Transactional
    public ServicePackage update(Long id, ServicePackage request) {
        ServicePackage existing = findById(id);
        existing.setTitle(request.getTitle());
        existing.setVehicleType(request.getVehicleType());
        existing.setDescription(request.getDescription());
        existing.setEstimatedHours(request.getEstimatedHours());
        existing.setPrice(request.getPrice());
        existing.setActive(request.isActive());
        return repository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        ServicePackage existing = findById(id);
        repository.delete(existing);
    }
}
