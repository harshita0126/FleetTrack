package com.fleettrack.catalog.controller;

import com.fleettrack.catalog.model.ServicePackage;
import com.fleettrack.catalog.model.VehicleType;
import com.fleettrack.catalog.service.ServicePackageService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServicePackageController {

    private final ServicePackageService service;

    public ServicePackageController(ServicePackageService service) {
        this.service = service;
    }

    // GET /api/services?includeInactive=false
    @GetMapping
    public List<ServicePackage> getAll(@RequestParam(defaultValue = "false") boolean includeInactive) {
        return service.findAll(includeInactive);
    }

    // GET /api/services/search?vehicleType=CAR&keyword=oil
    @GetMapping("/search")
    public List<ServicePackage> search(@RequestParam(required = false) VehicleType vehicleType,
                                       @RequestParam(required = false) String keyword,
                                       @RequestParam(defaultValue = "false") boolean includeInactive) {
        return service.search(vehicleType, keyword, includeInactive);
    }

    // GET /api/services/{id}
    @GetMapping("/{id}")
    public ServicePackage getById(@PathVariable Long id) {
        return service.findById(id);
    }

    // POST /api/services  (Admin only - security comes with auth-service)
    @PostMapping
    public ResponseEntity<ServicePackage> create(@Valid @RequestBody ServicePackage request) {
        ServicePackage saved = service.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(saved.getId()).toUri();
        return ResponseEntity.created(location).body(saved);
    }

    // PUT /api/services/{id}  (Admin only)
    @PutMapping("/{id}")
    public ServicePackage update(@PathVariable Long id, @Valid @RequestBody ServicePackage request) {
        return service.update(id, request);
    }

    // DELETE /api/services/{id}  (Admin only)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
