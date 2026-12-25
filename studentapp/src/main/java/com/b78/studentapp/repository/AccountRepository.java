package com.b78.studentapp.repository;
import com.b78.studentapp.entity.Account;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AccountRepository extends JpaRepository<Account,Long>{
 Optional<Account> findByEmailIgnoreCaseOrRollNumberIgnoreCase(String email,String rollNumber);
 Optional<Account> findByEmailIgnoreCase(String email);
 boolean existsByEmailIgnoreCase(String email); boolean existsByRollNumberIgnoreCase(String rollNumber);
 boolean existsByEmployeeIdIgnoreCase(String employeeId); long countByRole(String role);
}
