package com.b78.studentapp.service;

import com.b78.studentapp.dto.AdminRegistrationRequest;
import com.b78.studentapp.dto.InitialAdminRegistrationRequest;
import com.b78.studentapp.entity.Account;
import com.b78.studentapp.repository.AccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminAccountService {
    private final AccountRepository accounts;
    private final PasswordEncoder passwords;

    public AdminAccountService(AccountRepository accounts, PasswordEncoder passwords) {
        this.accounts = accounts;
        this.passwords = passwords;
    }

    public synchronized void registerInitial(InitialAdminRegistrationRequest request) {
        if (accounts.countByRole("ADMIN") > 0) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Initial administrator setup is unavailable");
        }
        if (!request.password().equals(request.confirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords do not match");
        }
        if (accounts.existsByEmailIgnoreCase(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        Account account = new Account();
        account.setName(request.name().trim());
        account.setEmail(request.email().trim());
        account.setPassword(passwords.encode(request.password()));
        account.setRole("ADMIN");
        accounts.save(account);
    }

    public void register(AdminRegistrationRequest request) { registerAccount(request); }

    private void registerAccount(AdminRegistrationRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords do not match");
        }
        if (accounts.existsByEmailIgnoreCase(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }
        if (accounts.existsByEmployeeIdIgnoreCase(request.employeeId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Employee ID is already registered");
        }

        Account account = new Account();
        account.setName(request.name().trim());
        account.setEmail(request.email().trim());
        account.setEmployeeId(request.employeeId().trim());
        account.setPhone(request.phone().trim());
        account.setPassword(passwords.encode(request.password()));
        account.setRole("ADMIN");
        accounts.save(account);
    }
}
