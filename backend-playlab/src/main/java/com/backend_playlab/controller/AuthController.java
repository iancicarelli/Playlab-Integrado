package com.backend_playlab.controller;

import com.backend_playlab.service.AuthService;
import com.backend_playlab.service.AuthService.Session;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    // Las mismas reglas están en Playlab/src/services/cuenta.js
    public record SignUpRequest(
            @NotNull(message = "Escribe un nombre de usuario.")
            @Pattern(regexp = "[A-Za-z0-9_-]{3,20}",
                    message = "Usa de 3 a 20 letras sin tilde, números, guiones o guiones bajos.")
            String username,
            @NotNull(message = "Escribe una contraseña.")
            @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres.")
            String password) {}

    public record LogInRequest(
            @NotNull(message = "Escribe tu nombre de usuario.") String username,
            @NotNull(message = "Escribe tu contraseña.") String password) {}

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/sign-up")
    @ResponseStatus(HttpStatus.CREATED)
    public Session signUp(@RequestBody @Valid SignUpRequest request) {
        return authService.signUp(request.username(), request.password());
    }

    @PostMapping("/log-in")
    public Session logIn(@RequestBody @Valid LogInRequest request) {
        return authService.logIn(request.username(), request.password());
    }
}
