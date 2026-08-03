package com.E_commerce.project.Security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.ArrayList;
import java.util.List;

@Configuration
public class CorsConfig {

    @Value("${cors.allowed-origins:*}")
    private String allowedOriginsRaw;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        List<String> originPatterns = new ArrayList<>();
        if (allowedOriginsRaw != null && !allowedOriginsRaw.trim().isEmpty()) {
            for (String pattern : allowedOriginsRaw.split(",")) {
                originPatterns.add(pattern.trim());
            }
        }
        
        // Ensure default patterns match Vercel preview & production URLs + local dev
        if (originPatterns.contains("*") || originPatterns.isEmpty()) {
            config.setAllowedOriginPatterns(List.of("*", "https://*.vercel.app", "http://localhost:*"));
        } else {
            config.setAllowedOriginPatterns(originPatterns);
        }

        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setExposedHeaders(List.of("Authorization"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
