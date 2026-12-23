
package com.doceasy.backend.controller;

import com.doceasy.backend.mapper.HealthCheckMapper;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthCheckController {

    private final HealthCheckMapper healthCheckMapper;

    public HealthCheckController(HealthCheckMapper healthCheckMapper) {
        this.healthCheckMapper = healthCheckMapper;
    }

    @GetMapping("/api/health/db")
    public String checkDatabase() {
        Integer result = healthCheckMapper.selectOne();

        return "DOC EASY DB CONNECTION SUCCESS : " + result;
    }
}
