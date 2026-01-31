package com.openuni.connect.config;

import com.openuni.connect.entity.AppUser;
import com.openuni.connect.repository.AppUserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())
            .authorizeHttpRequests(auth -> auth

                // ✅ Allow preflight requests for CORS
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // ✅ Static files (optional)
                .requestMatchers(
                        "/",
                        "/index.html",
                        "/*.html",
                        "/css/**",
                        "/js/**",
                        "/images/**",
                        "/favicon.ico",
                        "/error"
                ).permitAll()

                // ✅ Auth endpoints
                .requestMatchers(HttpMethod.POST, "/auth/register").permitAll()
                .requestMatchers(HttpMethod.POST, "/auth/login").permitAll()

                // ✅ Admin-only: create faculty (and optionally admin later)
                .requestMatchers(HttpMethod.POST, "/auth/register/faculty").hasRole("ADMIN")
                // .requestMatchers(HttpMethod.POST, "/auth/register/admin").hasRole("ADMIN")

                // ✅ Courses browse is public
                .requestMatchers(HttpMethod.GET, "/courses/**").permitAll()

                // ✅ Admin manage courses
                .requestMatchers(HttpMethod.POST, "/courses/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/courses/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/courses/**").hasRole("ADMIN")

                // ✅ Materials (course-scoped)
                .requestMatchers(HttpMethod.GET, "/courses/*/materials").hasAnyRole("ADMIN", "STUDENT")
                .requestMatchers(HttpMethod.POST, "/courses/*/materials").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/courses/*/materials/*").hasRole("ADMIN")

                // ✅ Assignments (course-scoped)
                .requestMatchers(HttpMethod.GET, "/courses/*/assignments").hasAnyRole("ADMIN", "STUDENT")
                .requestMatchers(HttpMethod.POST, "/courses/*/assignments").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/courses/*/assignments/*").hasRole("ADMIN")

                // ✅ Submissions (NEW ROUTES we are using)
                // Student submits (POST /submissions)
                .requestMatchers(HttpMethod.POST, "/submissions/**").hasAnyRole("STUDENT", "ADMIN")
                // Student views own submission (GET /submissions/me/assignment/{id})
                .requestMatchers(HttpMethod.GET, "/submissions/me/**").hasAnyRole("STUDENT", "ADMIN")
                // Admin views all submissions for an assignment (GET /submissions/assignment/{id})
                .requestMatchers(HttpMethod.GET, "/submissions/assignment/**").hasRole("ADMIN")
                // Admin grades (PUT /submissions/{submissionId}/grade)
                .requestMatchers(HttpMethod.PUT, "/submissions/**").hasRole("ADMIN")

                // ✅ Enrollments
                .requestMatchers(HttpMethod.GET, "/enrollments").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/enrollments").hasRole("STUDENT")
                .requestMatchers(HttpMethod.GET, "/enrollments/me").hasRole("STUDENT")
                .requestMatchers(HttpMethod.GET, "/enrollments/my").hasRole("STUDENT")
                .requestMatchers(HttpMethod.DELETE, "/enrollments/**").hasRole("STUDENT")

                .anyRequest().authenticated()
            )
            .httpBasic(Customizer.withDefaults());

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public UserDetailsService userDetailsService(AppUserRepository repo) {
        return username -> {
            AppUser user = repo.findByUsername(username)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

            String role = user.getRole(); // ADMIN / STUDENT / FACULTY (or ROLE_ADMIN etc)
            if (role != null && role.startsWith("ROLE_")) {
                role = role.substring(5);
            }

            return new org.springframework.security.core.userdetails.User(
                    user.getUsername(),
                    user.getPassword(),
                    user.isEnabled(),
                    true, true, true,
                    List.of(new SimpleGrantedAuthority("ROLE_" + role))
            );
        };
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
