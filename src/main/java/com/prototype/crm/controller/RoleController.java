package com.prototype.crm.controller;

import com.prototype.crm.model.dto.request.RoleReqDTO;
import com.prototype.crm.model.dto.response.UserRespDTO;
import com.prototype.crm.model.records.RoleAssignmentDTO;
import com.prototype.crm.service.RoleService;
import com.prototype.crm.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/role")
@RequiredArgsConstructor
public class RoleController {

    private final UserService userService;
    private final RoleService roleService;

    @PostMapping("/")
//    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> addRole (
            @RequestBody RoleReqDTO roleReqDTO
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roleService.addRole(roleReqDTO));
    }

    @PostMapping("/assign")
    @PutMapping("/assign")
//    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> assignRoles(@RequestBody RoleAssignmentDTO dto) {
        try {
            UserRespDTO updated = userService.assignRolesToUser(dto.userId(), dto.roleNames());
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // ✅ Listar todos los usuarios (para que el ADMIN vea quién está pendiente)
    @GetMapping("/users")
//    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> listUsers() {
        return ResponseEntity.ok(userService.listAllUsers());
    }

    @GetMapping("/")
//    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> listRoles(
            @RequestParam(required = false) String filter
    ) {
        return ResponseEntity.ok(roleService.searchRole(filter));     // ← ver Lote 3
    }

}
