package com.fleettrack.booking.service;

import com.fleettrack.booking.dto.ServicePackageDto;
import com.fleettrack.booking.exception.ResourceNotFoundException;
import com.fleettrack.booking.exception.ServiceUnavailableException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

/** Talks to catalog-service over REST. */
@Component
public class CatalogClient {

    private final RestClient restClient;

    public CatalogClient(@Value("${catalog.service.url}") String baseUrl) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(5000);
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
    }

    public ServicePackageDto getService(Long serviceId) {
        try {
            ServicePackageDto dto = restClient.get()
                    .uri("/api/services/{id}", serviceId)
                    .retrieve()
                    .body(ServicePackageDto.class);
            if (dto == null) {
                throw new ResourceNotFoundException("Service package not found with id " + serviceId);
            }
            return dto;
        } catch (HttpClientErrorException.NotFound e) {
            throw new ResourceNotFoundException("Service package not found with id " + serviceId);
        } catch (ResourceAccessException | HttpServerErrorException e) {
            throw new ServiceUnavailableException("Catalog service is not reachable right now. Please try again later.");
        }
    }
}
