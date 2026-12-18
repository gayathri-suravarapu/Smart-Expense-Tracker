package com.expensetracker.service;

import com.expensetracker.entity.Budget;
import com.expensetracker.entity.User;
import com.expensetracker.repository.BudgetRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;

    public BudgetService(BudgetRepository budgetRepository) {
        this.budgetRepository = budgetRepository;
    }

    public List<Budget> getAllBudgets(Long userId) {
        return budgetRepository.findAllByUser_Id(userId);
    }

    public Budget saveBudget(Budget budget, User user) {

        Budget existing = budgetRepository
                .findByCategoryAndMonthAndUser_Id(
                        budget.getCategory(),
                        budget.getMonth(),
                        user.getId()
                )
                .orElse(null);

        if (existing != null) {
            existing.setAmount(budget.getAmount());
            return budgetRepository.save(existing);
        }

        budget.setUser(user);
        return budgetRepository.save(budget);
    }

    public void deleteBudget(Long id, Long userId) {

        Budget budget = budgetRepository
                .findByIdAndUser_Id(id, userId)
                .orElseThrow(() ->
                        new RuntimeException("Budget not found"));

        budgetRepository.delete(budget);
    }
}