package com.b78.studentapp.repository;
import com.b78.studentapp.entity.StudentMark;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface StudentMarkRepository extends JpaRepository<StudentMark,Long> {
 List<StudentMark> findAllByOrderByRecordedAtDesc();
 List<StudentMark> findByStudent_IdOrderBySemesterAsc(Long studentId);
}
