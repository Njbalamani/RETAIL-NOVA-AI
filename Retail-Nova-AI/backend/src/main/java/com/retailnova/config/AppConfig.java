package com.retailnova.config;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;
import org.springframework.beans.factory.annotation.Value;

@Configuration
public class AppConfig {
    @Bean
    public RestClient aiRestClient(RestClient.Builder builder, @Value("${app.ai.base-url}") String baseUrl) {
        return builder.baseUrl(baseUrl).build();
    }
}
