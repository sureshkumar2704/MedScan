package com.medscan.backend.security.jwt;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.lang.reflect.Field;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

public class JwtUtilsTest {

    @Test
    public void generatesAndValidatesToken_WithPlainTextSecret() throws Exception {
        JwtUtils utils = new JwtUtils();
        setField(utils, "jwtSecret", "dev-only-change-me");
        setField(utils, "jwtExpirationMs", 60_000);

        UserDetails userDetails = new User("alice", "password", List.of());

        String token = utils.generateJwtToken(userDetails);
        assertNotNull(token);
        assertTrue(token.length() > 20);

        assertTrue(utils.validateJwtToken(token));
        assertEquals("alice", utils.getUserNameFromJwtToken(token));
    }

    private static void setField(Object target, String fieldName, Object value) throws Exception {
        Field field = target.getClass().getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(target, value);
    }
}
