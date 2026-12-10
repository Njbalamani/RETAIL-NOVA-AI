package com.retailnova;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiSmokeTest {
    @Autowired MockMvc mvc;

    @Test
    void loginAndAccessProtectedEndpoint() throws Exception {
        String reg = "{\"email\":\"smoke@retailnova.ai\",\"fullName\":\"Smoke\",\"password\":\"Smoke@12345\"}";
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON).content(reg))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"smoke@retailnova.ai\",\"password\":\"Smoke@12345\"}"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/stores")).andExpect(status().isUnauthorized());
    }
}
