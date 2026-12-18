package com.prototype.crm.service;

import com.prototype.crm.model.dto.request.UserReqDTO;
import com.prototype.crm.model.dto.response.UserRespDTO;

import java.util.List;
import java.util.Set;
import java.util.UUID;

public interface UserService {

    UserRespDTO addUser(UserReqDTO users);

    UserRespDTO assignRolesToUser(UUID userId, Set<String> roleNames);

    List<UserRespDTO> listAllUsers();

}
