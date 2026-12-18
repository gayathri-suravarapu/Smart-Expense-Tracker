package com.expensetracker.repository;

import com.expensetracker.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findAllByUser_Id(Long userId);

    Optional<Budget> findByIdAndUser_Id(Long id, Long userId);

    Optional<Budget> findByCategoryAndMonthAndUser_Id(
            String category,
            String month,
            Long userId
    );
}