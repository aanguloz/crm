package com.prototype.crm.service.imp;

import com.prototype.crm.model.dto.request.UserReqDTO;
import com.prototype.crm.model.dto.response.UserRespDTO;
import com.prototype.crm.model.entity.Role;
import com.prototype.crm.model.entity.Users;
import com.prototype.crm.repository.RoleRepository;
import com.prototype.crm.repository.UserRepository;
import com.prototype.crm.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImp implements UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserRespDTO addUser(UserReqDTO users) {

        if (userRepository.existsByUsername(users.getUsername()))
            throw new RuntimeException("El usuario ya existe...");

        if (userRepository.existsByEmail(users.getEmail()))
            throw new RuntimeException("El e-mail ya existe...");

        Users userToSaved = new Users();
        userToSaved.setEmail(users.getEmail());
        userToSaved.setUsername(users.getUsername());
        userToSaved.setPassword(passwordEncoder.encode(users.getPassword()));
        userRepository.save(userToSaved);
        return toDTO(userToSaved);
    }

    @Override
    public UserRespDTO assignRolesToUser(UUID userId, Set<String> roleNames) {
        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // 1) normalizar + deduplicar (arregla el falso error por duplicados)
        Set<String> requested = roleNames.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
        if (requested.isEmpty())
            throw new RuntimeException("Debe indicar al menos un rol.");

        // 2) buscar y reportar con precisión qué faltó (arregla el 0!=0 silencioso)
        Set<Role> roles = roleRepository.findAllByNameIn(requested);
        if (roles.size() != requested.size()) {
            Set<String> found = roles.stream().map(Role::getName).collect(Collectors.toSet());
            List<String> missing = requested.stream().filter(r -> !found.contains(r)).toList();
            throw new RuntimeException("Roles inexistentes: " + missing);
        }

        // 3) REEMPLAZO total (decisión de diseño #2)
        user.setRoles(roles);
        userRepository.save(user);
        return toDTO(user);
    }

    @Override
    public List<UserRespDTO> listAllUsers() {
        return userRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private UserRespDTO toDTO(Users u) {
        List<String> roles = u.getRoles().stream()
                .map(Role::getName).sorted().toList();
        return new UserRespDTO(u.getId(), u.getEmail(), u.getUsername(), roles);
    }
}
