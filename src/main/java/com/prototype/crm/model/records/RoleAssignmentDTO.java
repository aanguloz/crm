package com.prototype.crm.model.records;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

public record RoleAssignmentDTO(
        UUID userId,
        Set<String> roleNames
) {
    // Constructor alternativo para Jackson (recibe List, delega al canónico con Set)
    public RoleAssignmentDTO(UUID userId, List<String> roleNames) {
        this(userId, new HashSet<>(roleNames));
    }
}