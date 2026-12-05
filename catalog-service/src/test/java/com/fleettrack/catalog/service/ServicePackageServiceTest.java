package com.fleettrack.catalog.service;

import com.fleettrack.catalog.exception.ResourceNotFoundException;
import com.fleettrack.catalog.model.ServicePackage;
import com.fleettrack.catalog.model.VehicleType;
import com.fleettrack.catalog.repository.ServicePackageRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ServicePackageServiceTest {

    @Mock
    private ServicePackageRepository repository;

    @InjectMocks
    private ServicePackageService service;

    private ServicePackage sample() {
        ServicePackage p = new ServicePackage();
        p.setTitle("Full Synthetic Oil Change");
        p.setVehicleType(VehicleType.CAR);
        p.setDescription("Engine oil + filter replacement");
        p.setEstimatedHours(1.5);
        p.setPrice(new BigDecimal("2499.00"));
        p.setActive(true);
        return p;
    }

    // ---------- 1. Creating a ServicePackage ----------

    @Test
    @DisplayName("create: saves the package and ignores a client-supplied id")
    void create_savesPackage_andIgnoresClientId() {
        ServicePackage request = sample();
        request.setId(99L); // client tries to force an id

        when(repository.save(any(ServicePackage.class))).thenAnswer(inv -> {
            ServicePackage p = inv.getArgument(0);
            assertThat(p.getId()).as("id must be cleared before saving").isNull();
            p.setId(1L); // what the database would do
            return p;
        });

        ServicePackage saved = service.create(request);

        assertThat(saved.getId()).isEqualTo(1L);
        assertThat(saved.getTitle()).isEqualTo("Full Synthetic Oil Change");
        assertThat(saved.getPrice()).isEqualByComparingTo("2499.00");
        verify(repository).save(request);
    }

    // ---------- 1. Retrieving a ServicePackage ----------

    @Test
    @DisplayName("findById: returns the package when it exists")
    void findById_returnsPackage() {
        ServicePackage existing = sample();
        existing.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(existing));

        ServicePackage result = service.findById(1L);

        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getVehicleType()).isEqualTo(VehicleType.CAR);
    }

    @Test
    @DisplayName("findById: throws ResourceNotFoundException when it does not exist")
    void findById_throwsWhenMissing() {
        when(repository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById(404L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("404");
    }

    @Test
    @DisplayName("findAll: returns what the repository finds")
    void findAll_returnsList() {
        ServicePackage p = sample();
        p.setId(1L);
        when(repository.findAll(ArgumentMatchers.<Specification<ServicePackage>>any()))
                .thenReturn(List.of(p));

        List<ServicePackage> result = service.findAll(false);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTitle()).isEqualTo("Full Synthetic Oil Change");
    }

    @Test
    @DisplayName("search: returns matches for vehicle type + keyword")
    void search_returnsMatches() {
        ServicePackage p = sample();
        p.setId(1L);
        when(repository.findAll(ArgumentMatchers.<Specification<ServicePackage>>any()))
                .thenReturn(List.of(p));

        List<ServicePackage> result = service.search(VehicleType.CAR, "oil", false);

        assertThat(result).extracting(ServicePackage::getId).containsExactly(1L);
    }

    // ---------- update / delete ----------

    @Test
    @DisplayName("update: copies all fields onto the existing package")
    void update_updatesFields() {
        ServicePackage existing = sample();
        existing.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(any(ServicePackage.class))).thenAnswer(inv -> inv.getArgument(0));

        ServicePackage changes = sample();
        changes.setTitle("Premium Oil Change");
        changes.setPrice(new BigDecimal("3299.00"));
        changes.setActive(false);

        ServicePackage updated = service.update(1L, changes);

        assertThat(updated.getId()).isEqualTo(1L);
        assertThat(updated.getTitle()).isEqualTo("Premium Oil Change");
        assertThat(updated.getPrice()).isEqualByComparingTo("3299.00");
        assertThat(updated.isActive()).isFalse();
    }

    @Test
    @DisplayName("update: throws and saves nothing when the package does not exist")
    void update_throwsWhenMissing() {
        when(repository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.update(404L, sample()))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(repository, never()).save(any(ServicePackage.class));
    }

    @Test
    @DisplayName("delete: deletes an existing package")
    void delete_deletesExisting() {
        ServicePackage existing = sample();
        existing.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(existing));

        service.delete(1L);

        verify(repository).delete(existing);
    }

    @Test
    @DisplayName("delete: throws and deletes nothing when the package does not exist")
    void delete_throwsWhenMissing() {
        when(repository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.delete(404L))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(repository, never()).delete(any(ServicePackage.class));
    }
}
