package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.request.CreateTeamMemberRequest;
import com.bandwidth.planner.dto.request.UpdateTeamMemberRequest;
import com.bandwidth.planner.dto.response.TeamMemberResponse;
import com.bandwidth.planner.mapper.TeamMemberMapper;
import com.bandwidth.planner.service.TeamMemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/team-members")
public class TeamMemberController {

    private final TeamMemberService service;

    public TeamMemberController(TeamMemberService service) {
        this.service = service;
    }

    @GetMapping
    public List<TeamMemberResponse> list() {
        return service.findAll().stream().map(TeamMemberMapper::toResponse).toList();
    }

    @GetMapping("/{id}")
    public TeamMemberResponse get(@PathVariable String id) {
        return TeamMemberMapper.toResponse(service.findById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TeamMemberResponse create(@Valid @RequestBody CreateTeamMemberRequest request) {
        return TeamMemberMapper.toResponse(service.create(request));
    }

    @PutMapping("/{id}")
    public TeamMemberResponse update(@PathVariable String id, @Valid @RequestBody UpdateTeamMemberRequest request) {
        return TeamMemberMapper.toResponse(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        service.delete(id);
    }
}
