package com.expensetracker.controller;

import com.expensetracker.entity.Budget;
import com.expensetracker.entity.User;
import com.expensetracker.service.BudgetService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping
    public List<Budget> getAllBudgets(
            @AuthenticationPrincipal User user) {

        return budgetService.getAllBudgets(user.getId());
    }

    @PostMapping
    public Budget saveBudget(
            @RequestBody Budget budget,
            @AuthenticationPrincipal User user) {

        return budgetService.saveBudget(budget, user);
    }

    @PutMapping("/{id}")
    public Budget updateBudget(
            @PathVariable Long id,
            @RequestBody Budget budget,
            @AuthenticationPrincipal User user) {

        budget.setId(id);
        return budgetService.saveBudget(budget, user);
    }

    @DeleteMapping("/{id}")
    public void deleteBudget(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        budgetService.deleteBudget(id, user.getId());
    }
}