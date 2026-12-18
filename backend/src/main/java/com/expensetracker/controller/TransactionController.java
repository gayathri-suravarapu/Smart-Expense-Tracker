package com.expensetracker.controller;

import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.User;
import com.expensetracker.service.TransactionService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping
    public List<Transaction> getAllTransactions(
            @AuthenticationPrincipal User user) {

        return transactionService.getAllTransactions(user.getId());
    }

    @PostMapping
    public Transaction addTransaction(
            @RequestBody Transaction transaction,
            @AuthenticationPrincipal User user) {

        return transactionService.addTransaction(transaction, user);
    }

    @PutMapping("/{id}")
    public Transaction updateTransaction(
            @PathVariable Long id,
            @RequestBody Transaction transaction,
            @AuthenticationPrincipal User user) {

        return transactionService.updateTransaction(
                id, transaction, user.getId());
    }

    @DeleteMapping("/{id}")
    public void deleteTransaction(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        transactionService.deleteTransaction(id, user.getId());
    }
}