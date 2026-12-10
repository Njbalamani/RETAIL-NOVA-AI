package com.retailnova;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.*;
import org.springframework.test.context.ActiveProfiles;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class IntegrationFlowTest {
    @LocalServerPort int port;
    @Autowired TestRestTemplate rest;

    private String base() { return "http://localhost:" + port + "/api/v1"; }

    @Test
    void endToEndCoreFlow() {
        Map<String,Object> reg = Map.of("email","flow@retailnova.ai","fullName","Flow User","password","Flow@12345");
        ResponseEntity<Map> regRes = rest.postForEntity(base()+"/auth/register", reg, Map.class);
        assertEquals(200, regRes.getStatusCode().value(), "reg:"+regRes.getBody());
        String token = (String) regRes.getBody().get("token");
        assertNotNull(token);

        HttpHeaders h = new HttpHeaders();
        h.setBearerAuth(token);
        h.setContentType(MediaType.APPLICATION_JSON);

        Map<String,Object> storeReq = Map.of("name","Flow Store","code","FLOW-001","city","Chennai","region","South","status","ACTIVE");
        ResponseEntity<Map> storeRes = rest.exchange(base()+"/stores", HttpMethod.POST, new HttpEntity<>(storeReq, h), Map.class);
        assertEquals(200, storeRes.getStatusCode().value(), "store:"+storeRes.getBody());
        int storeId = ((Number)storeRes.getBody().get("id")).intValue();

        Map<String,Object> prodReq = Map.of("name","Flow Product","sku","FLOW-SKU-1","category","Electronics","brand","Nova","price",1000,"cost",600,"status","ACTIVE");
        ResponseEntity<Map> prodRes = rest.exchange(base()+"/products", HttpMethod.POST, new HttpEntity<>(prodReq, h), Map.class);
        assertEquals(200, prodRes.getStatusCode().value(), "prod:"+prodRes.getBody());
        int productId = ((Number)prodRes.getBody().get("id")).intValue();

        Map<String,Object> invReq = Map.of("storeId",storeId,"productId",productId,"quantity",50,"reorderLevel",5,"reorderQty",20);
        ResponseEntity<Map> invRes = rest.exchange(base()+"/inventory", HttpMethod.POST, new HttpEntity<>(invReq, h), Map.class);
        assertEquals(200, invRes.getStatusCode().value(), "inv:"+invRes.getBody());

        Map<String,Object> custReq = Map.of("name","Flow Customer","email","flowcust@a.com","phone","123","segment","VIP");
        ResponseEntity<Map> custRes = rest.exchange(base()+"/customers", HttpMethod.POST, new HttpEntity<>(custReq, h), Map.class);
        assertEquals(200, custRes.getStatusCode().value(), "cust:"+custRes.getBody());
        int customerId = ((Number)custRes.getBody().get("id")).intValue();

        Map<String,Object> orderReq = Map.of("storeId",storeId,"customerId",customerId,"channel","ONLINE","status","PAID","items", java.util.List.of(Map.of("productId",productId,"quantity",2)));
        ResponseEntity<Map> orderRes = rest.exchange(base()+"/orders", HttpMethod.POST, new HttpEntity<>(orderReq, h), Map.class);
        assertEquals(200, orderRes.getStatusCode().value(), "order:"+orderRes.getBody());
        int orderId = ((Number)orderRes.getBody().get("id")).intValue();
        assertEquals(2000.0, ((Number)orderRes.getBody().get("totalAmount")).doubleValue(), 0.01);

        ResponseEntity<Map> getOrder = rest.exchange(base()+"/orders/"+orderId, HttpMethod.GET, new HttpEntity<>(h), Map.class);
        assertEquals(200, getOrder.getStatusCode().value(), "getOrder:"+getOrder.getBody());

        ResponseEntity<Map> dash = rest.exchange(base()+"/dashboard/summary", HttpMethod.GET, new HttpEntity<>(h), Map.class);
        assertEquals(200, dash.getStatusCode().value(), "dash:"+dash.getBody());
        assertTrue(((Number)dash.getBody().get("totalOrders")).intValue() >= 1);

        Map<String,Object> supReq = Map.of("name","Flow Supplier","contactName","Ana","email","s@s.com","phone","999","category","Electronics","status","ACTIVE","rating",5,"notes","ok");
        ResponseEntity<Map> supRes = rest.exchange(base()+"/suppliers", HttpMethod.POST, new HttpEntity<>(supReq, h), Map.class);
        assertEquals(200, supRes.getStatusCode().value(), "sup:"+supRes.getBody());
        ResponseEntity<Object> sups = rest.exchange(base()+"/suppliers", HttpMethod.GET, new HttpEntity<>(h), Object.class);
        assertEquals(200, sups.getStatusCode().value());

        ResponseEntity<Object> notifs = rest.exchange(base()+"/notifications", HttpMethod.GET, new HttpEntity<>(h), Object.class);
        assertEquals(200, notifs.getStatusCode().value());

        ResponseEntity<String> noAuth = rest.getForEntity(base()+"/stores", String.class);
        assertTrue(noAuth.getStatusCode().value() == 401 || noAuth.getStatusCode().value() == 403, "noAuth="+noAuth.getStatusCode().value());
        HttpHeaders bad = new HttpHeaders(); bad.setBearerAuth("badtoken");
        ResponseEntity<String> badAuth = rest.exchange(base()+"/stores", HttpMethod.GET, new HttpEntity<>(bad), String.class);
        assertTrue(badAuth.getStatusCode().value() == 401 || badAuth.getStatusCode().value() == 403, "badAuth="+badAuth.getStatusCode().value());
    }
}
