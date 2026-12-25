package com.b78.studentapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.b78.studentapp.entity.Student;

public interface StudentRepository extends JpaRepository<Student, Integer> {
}
