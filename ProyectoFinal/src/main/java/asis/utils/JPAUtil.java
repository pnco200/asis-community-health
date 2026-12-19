package asis.utils;

import jakarta.enterprise.context.RequestScoped;
import jakarta.enterprise.inject.Produces;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;

public class JPAUtil {
    private static final EntityManagerFactory emf =
            Persistence.createEntityManagerFactory("miUP-prod", java.util.Map.of(
                    "jakarta.persistence.jdbc.url", required("ASIS_DB_URL"),
                    "jakarta.persistence.jdbc.user", required("ASIS_DB_USER"),
                    "jakarta.persistence.jdbc.password", required("ASIS_DB_PASSWORD")));

    private static String required(String name) {
        String value = System.getenv(name);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("Missing environment variable: " + name);
        }
        return value;
    }

    @Produces
    @RequestScoped
    public EntityManager getEntityManager() {
        return emf.createEntityManager();
    }
}
