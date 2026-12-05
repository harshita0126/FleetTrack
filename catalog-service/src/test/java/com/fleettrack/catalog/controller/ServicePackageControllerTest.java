package com.fleettrack.catalog.controller;

import com.fleettrack.catalog.exception.GlobalExceptionHandler;
import com.fleettrack.catalog.exception.ResourceNotFoundException;
import com.fleettrack.catalog.model.ServicePackage;
import com.fleettrack.catalog.model.VehicleType;
import com.fleettrack.catalog.service.ServicePackageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Lightweight controller tests: no Spring context, no database. */
@ExtendWith(MockitoExtension.class)
class ServicePackageControllerTest {

    @Mock
    private ServicePackageService service;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new ServicePackageController(service))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private ServicePackage saved() {
        ServicePackage p = new ServicePackage();
        p.setId(1L);
        p.setTitle("Full Synthetic Oil Change");
        p.setVehicleType(VehicleType.CAR);
        p.setDescription("Engine oil + filter replacement");
        p.setEstimatedHours(1.5);
        p.setPrice(new BigDecimal("2499.00"));
        p.setActive(true);
        return p;
    }

    @Test
    @DisplayName("POST /api/services with valid body returns 201 and a Location header")
    void create_returns201() throws Exception {
        when(service.create(any(ServicePackage.class))).thenReturn(saved());

        String body = """
                {"title":"Full Synthetic Oil Change","vehicleType":"CAR",
                 "description":"Engine oil + filter replacement",
                 "estimatedHours":1.5,"price":2499.00,"active":true}
                """;

        mockMvc.perform(post("/api/services").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", org.hamcrest.Matchers.endsWith("/api/services/1")))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Full Synthetic Oil Change"));
    }

    @Test
    @DisplayName("POST /api/services with an invalid body returns 400 with field errors")
    void create_invalidBody_returns400() throws Exception {
        String body = """
                {"title":"","vehicleType":"CAR","estimatedHours":-2,"price":0}
                """;

        mockMvc.perform(post("/api/services").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.title").exists())
                .andExpect(jsonPath("$.fieldErrors.estimatedHours").exists())
                .andExpect(jsonPath("$.fieldErrors.price").exists());

        verifyNoInteractions(service);
    }

    @Test
    @DisplayName("POST /api/services with an unknown vehicleType returns 400")
    void create_unknownVehicleType_returns400() throws Exception {
        String body = """
                {"title":"Wash","vehicleType":"TRUCK","estimatedHours":1,"price":100}
                """;

        mockMvc.perform(post("/api/services").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    @DisplayName("GET /api/services/{id} returns the package")
    void getById_returnsPackage() throws Exception {
        when(service.findById(1L)).thenReturn(saved());

        mockMvc.perform(get("/api/services/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.vehicleType").value("CAR"));
    }

    @Test
    @DisplayName("GET /api/services/{id} returns 404 when the package does not exist")
    void getById_notFound_returns404() throws Exception {
        when(service.findById(99L)).thenThrow(new ResourceNotFoundException("Service package not found with id 99"));

        mockMvc.perform(get("/api/services/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Service package not found with id 99"));
    }

    @Test
    @DisplayName("GET /api/services returns the list")
    void getAll_returnsList() throws Exception {
        when(service.findAll(false)).thenReturn(List.of(saved()));

        mockMvc.perform(get("/api/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Full Synthetic Oil Change"));
    }
}
