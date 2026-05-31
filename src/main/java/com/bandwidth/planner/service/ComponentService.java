package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.CreateComponentRequest;
import com.bandwidth.planner.dto.request.UpdateComponentRequest;
import com.bandwidth.planner.entity.Component;
import com.bandwidth.planner.exception.ConflictException;
import com.bandwidth.planner.exception.ResourceNotFoundException;
import com.bandwidth.planner.repository.CITicketComponentRepository;
import com.bandwidth.planner.repository.ComponentRepository;
import com.bandwidth.planner.repository.ProficiencyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ComponentService {

    private final ComponentRepository componentRepo;
    private final ProficiencyRepository proficiencyRepo;
    private final CITicketComponentRepository ticketComponentRepo;

    public ComponentService(ComponentRepository componentRepo,
                            ProficiencyRepository proficiencyRepo,
                            CITicketComponentRepository ticketComponentRepo) {
        this.componentRepo = componentRepo;
        this.proficiencyRepo = proficiencyRepo;
        this.ticketComponentRepo = ticketComponentRepo;
    }

    @Transactional(readOnly = true)
    public List<Component> findAll() {
        return componentRepo.findAll();
    }

    @Transactional(readOnly = true)
    public Component findById(String id) {
        return componentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Component not found: " + id));
    }

    public Component create(CreateComponentRequest request) {
        componentRepo.findByNameIgnoreCase(request.name())
                .ifPresent(c -> { throw new ConflictException("Component with name '" + request.name() + "' already exists"); });

        Component component = new Component();
        component.setName(request.name());
        component.setDescription(request.description());
        return componentRepo.save(component);
    }

    public Component update(String id, UpdateComponentRequest request) {
        Component component = findById(id);

        if (request.name() != null) {
            componentRepo.findByNameIgnoreCase(request.name())
                    .filter(c -> !c.getId().equals(id))
                    .ifPresent(c -> { throw new ConflictException("Component with name '" + request.name() + "' already exists"); });
            component.setName(request.name());
        }
        if (request.description() != null) {
            component.setDescription(request.description());
        }
        return componentRepo.save(component);
    }

    public void delete(String id) {
        Component component = findById(id);

        if (!proficiencyRepo.findByComponentId(id).isEmpty()) {
            throw new ConflictException("Cannot delete component: referenced by team member proficiencies");
        }
        if (!ticketComponentRepo.findByComponentId(id).isEmpty()) {
            throw new ConflictException("Cannot delete component: referenced by CI tickets");
        }

        componentRepo.delete(component);
    }
}
