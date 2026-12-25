package com.b78.studentapp.controller;

import com.b78.studentapp.entity.Account;
import com.b78.studentapp.entity.AttendanceRecord;
import com.b78.studentapp.repository.AccountRepository;
import com.b78.studentapp.repository.AttendanceRepository;
import jakarta.transaction.Transactional;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/academic/attendance")
@CrossOrigin(origins = "http://localhost:3000")
@Transactional
public class AdminAttendanceController {
    private final AttendanceRepository attendance;
    private final AccountRepository accounts;
    public AdminAttendanceController(AttendanceRepository attendance, AccountRepository accounts) { this.attendance = attendance; this.accounts = accounts; }

    @GetMapping public List<Map<String,Object>> list() { return attendance.findAllByOrderByDateDesc().stream().map(this::view).toList(); }
    @PostMapping public Map<String,Object> create(@RequestBody Map<String,Object> body) { AttendanceRecord item = new AttendanceRecord(); apply(item, body); return view(attendance.save(item)); }
    @PutMapping("/{id}") public Map<String,Object> update(@PathVariable long id, @RequestBody Map<String,Object> body) { AttendanceRecord item = attendance.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)); apply(item, body); return view(attendance.save(item)); }
    @DeleteMapping("/{id}") public void delete(@PathVariable long id) { attendance.deleteById(id); }

    private void apply(AttendanceRecord item, Map<String,Object> body) {
        Integer id = number(body.get("studentId"));
        Account student = id == null ? null : accounts.findById(id.longValue()).orElse(null);
        String subject = text(body.get("subject")), status = text(body.get("status")).toUpperCase(java.util.Locale.ROOT);
        LocalDate date; try { date = LocalDate.parse(text(body.get("date"))); } catch (RuntimeException e) { date = null; }
        if (student == null || !"STUDENT".equals(student.getRole()) || subject.isBlank() || date == null || !java.util.Set.of("PRESENT","ABSENT").contains(status))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide a student, subject, date and Present/Absent status");
        item.setStudent(student); item.setSubject(subject); item.setDate(date); item.setStatus(status);
    }
    private String text(Object value) { return value == null ? "" : value.toString().trim(); }
    private Integer number(Object value) { if(value instanceof Number n)return n.intValue();try{return value==null?null:Integer.valueOf(value.toString());}catch(NumberFormatException e){return null;} }
    private Map<String,Object> view(AttendanceRecord a) { Map<String,Object> d=new LinkedHashMap<>();d.put("id",a.getId());d.put("studentId",a.getStudent().getId());d.put("studentName",a.getStudent().getName());d.put("rollNumber",a.getStudent().getRollNumber());d.put("subject",a.getSubject());d.put("date",a.getDate().toString());d.put("status",a.getStatus());return d; }
}
