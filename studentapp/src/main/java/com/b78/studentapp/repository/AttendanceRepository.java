package com.b78.studentapp.repository;
import com.b78.studentapp.entity.AttendanceRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AttendanceRepository extends JpaRepository<AttendanceRecord,Long> {
 List<AttendanceRecord> findAllByOrderByDateDesc();
 List<AttendanceRecord> findByStudent_IdOrderByDateDesc(Long studentId);
}
