package com.E_commerce.project.Config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import javax.sql.DataSource;
import java.net.URI;

@Configuration
public class DataSourceConfig {

    @Value("${DATABASE_URL:}")
    private String envDatabaseUrl;

    @Value("${DATABASE_USERNAME:root}")
    private String envUsername;

    @Value("${DATABASE_PASSWORD:UDAYreddy1210@}")
    private String envPassword;

    @Bean
    @Primary
    public DataSource dataSource() {
        String rawUrl = envDatabaseUrl != null ? envDatabaseUrl.trim() : "";
        
        // Default to local MySQL if no DATABASE_URL is provided
        if (rawUrl.isEmpty()) {
            rawUrl = "jdbc:mysql://localhost:3306/e-commerce?allowPublicKeyRetrieval=true&useSSL=false&serverTimezone=UTC";
        }

        String targetUrl = rawUrl;
        String username = envUsername;
        String password = envPassword;
        String driverClass = "com.mysql.cj.jdbc.Driver";

        // Handle PostgreSQL URLs (both postgresql:// and jdbc:postgresql://)
        if (rawUrl.startsWith("postgresql://") || rawUrl.startsWith("postgres://") || rawUrl.startsWith("jdbc:postgresql://")) {
            driverClass = "org.postgresql.Driver";
            
            try {
                String parseableUrl = rawUrl;
                if (parseableUrl.startsWith("jdbc:")) {
                    parseableUrl = parseableUrl.substring(5);
                }
                parseableUrl = parseableUrl.replace("postgresql://", "http://").replace("postgres://", "http://");
                
                URI uri = new URI(parseableUrl);
                String host = uri.getHost();
                int port = uri.getPort() > 0 ? uri.getPort() : 5432;
                String dbPath = uri.getPath();

                if (host != null) {
                    targetUrl = "jdbc:postgresql://" + host + ":" + port + dbPath;
                }

                if (uri.getUserInfo() != null) {
                    String[] userInfo = uri.getUserInfo().split(":", 2);
                    username = userInfo[0];
                    if (userInfo.length > 1) {
                        password = userInfo[1];
                    }
                }
            } catch (Exception e) {
                System.err.println("Warning: Could not parse PostgreSQL URL details, using raw URL: " + e.getMessage());
            }
        }

        System.out.println("Connecting to Database -> URL: " + targetUrl + " | Driver: " + driverClass);

        return DataSourceBuilder.create()
                .url(targetUrl)
                .username(username)
                .password(password)
                .driverClassName(driverClass)
                .build();
    }
}
