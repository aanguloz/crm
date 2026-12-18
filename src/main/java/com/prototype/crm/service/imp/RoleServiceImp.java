package com.prototype.crm.service.imp;

import com.prototype.crm.model.dto.request.RoleReqDTO;
import com.prototype.crm.model.dto.response.RoleRespDTO;
import com.prototype.crm.model.entity.Role;
import com.prototype.crm.repository.RoleRepository;
import com.prototype.crm.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleServiceImp implements RoleService {

    private final RoleRepository roleRepository;

    @Override
    public RoleRespDTO addRole(RoleReqDTO roleReqDTO) {

        if (roleReqDTO.getName() == null || roleReqDTO.getName().isEmpty()) {
            throw new RuntimeException("Role needs a name... Verify again... !!");
        }

        Role role = Role.builder()
                .name(roleReqDTO.getName())
                .description(roleReqDTO.getDescription())
                .build();

        Role roleSaved = roleRepository.save(role);

        return new RoleRespDTO(
                roleSaved.getId(),
                roleSaved.getName(),
                roleSaved.getDescription()
        );
    }

    @Override
    public List<RoleRespDTO> searchRole(String filter) {
        List<Role> roles = roleRepository.search(filter);

        // 2. Convertimos (mapeamos) cada entidad Role a RoleRespDTO
        return roles.stream()
                .map(role -> new RoleRespDTO(role.getId(), role.getName(), role.getDescription()))
                .collect(Collectors.toList()); // O .toList() si usas Java 16+
    }
}
