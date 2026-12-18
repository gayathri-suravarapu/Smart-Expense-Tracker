package com.expensetracker.service;

import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.User;
import com.expensetracker.repository.TransactionRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public List<Transaction> getAllTransactions(Long userId) {
        return transactionRepository.findAllByUser_Id(userId);
    }

    public Transaction addTransaction(Transaction transaction, User user) {
        transaction.setUser(user);
        return transactionRepository.save(transaction);
    }

    public Transaction updateTransaction(
            Long id, Transaction transaction, Long userId) {

        Transaction existing = transactionRepository
                .findByIdAndUser_Id(id, userId)
                .orElseThrow(() ->
                        new RuntimeException("Transaction not found"));

        existing.setTitle(transaction.getTitle());
        existing.setAmount(transaction.getAmount());
        existing.setType(transaction.getType());
        existing.setCategory(transaction.getCategory());
        existing.setDate(transaction.getDate());

        return transactionRepository.save(existing);
    }

    public void deleteTransaction(Long id, Long userId) {

        Transaction existing = transactionRepository
                .findByIdAndUser_Id(id, userId)
                .orElseThrow(() ->
                        new RuntimeException("Transaction not found"));

        transactionRepository.delete(existing);
    }
}