package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.CreateTicketCategoryRequest;
import com.bandwidth.planner.dto.request.UpdateTicketCategoryRequest;
import com.bandwidth.planner.entity.TicketCategory;
import com.bandwidth.planner.exception.ConflictException;
import com.bandwidth.planner.exception.ResourceNotFoundException;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.TicketCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@Transactional
public class TicketCategoryService {

    private final TicketCategoryRepository categoryRepo;
    private final CITicketRepository ticketRepo;

    public TicketCategoryService(TicketCategoryRepository categoryRepo, CITicketRepository ticketRepo) {
        this.categoryRepo = categoryRepo;
        this.ticketRepo = ticketRepo;
    }

    @Transactional(readOnly = true)
    public List<TicketCategory> findAll() {
        return categoryRepo.findAll().stream()
                .sorted(Comparator.comparing(TicketCategory::getName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketCategory findById(String id) {
        return categoryRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
    }

    public TicketCategory create(CreateTicketCategoryRequest request) {
        categoryRepo.findByNameIgnoreCase(request.name().trim()).ifPresent(existing -> {
            throw new ConflictException("A category named '" + request.name() + "' already exists.");
        });
        TicketCategory category = new TicketCategory();
        category.setName(request.name().trim());
        category.setDescription(request.description());
        return categoryRepo.save(category);
    }

    public TicketCategory update(String id, UpdateTicketCategoryRequest request) {
        TicketCategory category = findById(id);
        if (categoryRepo.existsByNameIgnoreCaseAndIdNot(request.name().trim(), id)) {
            throw new ConflictException("A category named '" + request.name() + "' already exists.");
        }
        category.setName(request.name().trim());
        category.setDescription(request.description());
        return categoryRepo.save(category);
    }

    public void delete(String id) {
        TicketCategory category = findById(id);
        long inUse = ticketRepo.countByCategoryId(id);
        if (inUse > 0) {
            throw new ConflictException("Category '" + category.getName() + "' is used by " + inUse + " ticket(s) and cannot be deleted.");
        }
        categoryRepo.delete(category);
    }
}
