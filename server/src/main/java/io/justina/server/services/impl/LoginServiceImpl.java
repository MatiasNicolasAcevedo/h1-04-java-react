package io.justina.server.services.impl;

import io.justina.server.config.jwt.JwtService;
import io.justina.server.dtos.request.LoginRequestDTO;
import io.justina.server.dtos.response.LoginResponseDTO;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.Patient;
import io.justina.server.entities.User;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.services.LoginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

@Service
public class LoginServiceImpl implements LoginService {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Override
    public LoginResponseDTO login(LoginRequestDTO loginRequest) throws AuthenticationException {
        try {
            // The account whose password was checked: looking it up again by email could find another one
            User userDetails = (User) authenticationManager
                    .authenticate(new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()))
                    .getPrincipal();
            String token = jwtService.getToken(userDetails);
            String role = userDetails.getRole().getName();

            Long id = null;
            if (role.equals("ADMIN")) {
                id = userDetails.getId();
            } else if (role.equals("DOCTOR")) {
                Doctor doctor = doctorRepository.findByUser(userDetails);
                if (doctor != null) {
                    id = doctor.getId();
                }
            } else if (role.equals("PATIENT")) {
                Patient patient = patientRepository.findByUser(userDetails);
                if (patient != null) {
                    id = patient.getId();
                }
            }

            return LoginResponseDTO.builder()
                    .token(token)
                    .role(role)
                    .id(id)
                    .message("Welcome to Justina.io")
                    .build();
        } catch (AuthenticationException e) {
            // Spring checks it before the password: telling it apart would reveal who has an account
            String reason = e instanceof DisabledException ? "Bad credentials" : e.getMessage();
            return LoginResponseDTO.builder()
                    .token(null)
                    .role(null)
                    .id(null)
                    .message("Error al iniciar sesión: " + reason)
                    .build();
        }
    }

}

